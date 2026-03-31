import { elasticsearch } from '../utils/elasticsearch';
import { prisma } from '../utils/database';
import logger from '../utils/logger';

const COURSES_INDEX = 'courses';

export interface SearchQuery {
  query: string;
  filters?: {
    difficulty?: string[];
    tags?: string[];
    technologyStack?: string[];
  };
  page?: number;
  limit?: number;
}

export class SearchService {
  /**
   * Initialize course search index
   */
  async initializeIndex() {
    const mapping = {
      properties: {
        title: {
          type: 'text',
          analyzer: 'autocomplete',
          fields: {
            keyword: {
              type: 'keyword',
            },
            standard: {
              type: 'text',
              analyzer: 'standard',
            },
          },
        },
        description: {
          type: 'text',
          analyzer: 'standard',
        },
        short_description: {
          type: 'text',
          analyzer: 'standard',
        },
        difficulty: {
          type: 'keyword',
        },
        technology_stack: {
          type: 'text',
          fields: {
            keyword: {
              type: 'keyword',
            },
          },
        },
        tags: {
          type: 'keyword',
        },
        objectives: {
          type: 'text',
        },
        prerequisites: {
          type: 'text',
        },
        instructor_name: {
          type: 'text',
          fields: {
            keyword: {
              type: 'keyword',
            },
          },
        },
        estimated_hours: {
          type: 'integer',
        },
        enrolled_count: {
          type: 'integer',
        },
        rating_average: {
          type: 'float',
        },
        is_published: {
          type: 'boolean',
        },
        is_featured: {
          type: 'boolean',
        },
        published_at: {
          type: 'date',
        },
        created_at: {
          type: 'date',
        },
      },
    };

    await elasticsearch.createIndex(COURSES_INDEX, mapping);

    logger.info('Course search index initialized');
  }

  /**
   * Index a course
   */
  async indexCourse(courseId: string) {
    const course = await prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) {
      logger.warn('Course not found for indexing', { courseId });
      return;
    }

    // Only index published courses
    if (!course.is_published) {
      logger.debug('Skipping indexing for unpublished course', { courseId });
      return;
    }

    const document = {
      title: course.title,
      description: course.description,
      short_description: course.short_description,
      difficulty: course.difficulty,
      technology_stack: course.technology_stack,
      tags: course.tags,
      objectives: course.objectives,
      prerequisites: course.prerequisites,
      instructor_name: course.instructor_name,
      estimated_hours: course.estimated_hours,
      enrolled_count: course.enrolled_count,
      rating_average: course.rating_average,
      is_published: course.is_published,
      is_featured: course.is_featured,
      published_at: course.published_at,
      created_at: course.created_at,
    };

    await elasticsearch.indexDocument(COURSES_INDEX, courseId, document);

    logger.info('Course indexed', { courseId });
  }

  /**
   * Update course in index
   */
  async updateCourse(courseId: string) {
    await this.indexCourse(courseId); // Reindex the course
  }

  /**
   * Remove course from index
   */
  async deleteCourse(courseId: string) {
    await elasticsearch.deleteDocument(COURSES_INDEX, courseId);

    logger.info('Course removed from index', { courseId });
  }

  /**
   * Reindex all courses
   */
  async reindexAllCourses() {
    const courses = await prisma.course.findMany({
      where: { is_published: true },
    });

    const documents = courses.map(course => ({
      id: course.id,
      doc: {
        title: course.title,
        description: course.description,
        short_description: course.short_description,
        difficulty: course.difficulty,
        technology_stack: course.technology_stack,
        tags: course.tags,
        objectives: course.objectives,
        prerequisites: course.prerequisites,
        instructor_name: course.instructor_name,
        estimated_hours: course.estimated_hours,
        enrolled_count: course.enrolled_count,
        rating_average: course.rating_average,
        is_published: course.is_published,
        is_featured: course.is_featured,
        published_at: course.published_at,
        created_at: course.created_at,
      },
    }));

    await elasticsearch.bulkIndex(COURSES_INDEX, documents);

    logger.info('All courses reindexed', { count: courses.length });

    return { indexed: courses.length };
  }

  /**
   * Search courses
   */
  async searchCourses(searchQuery: SearchQuery) {
    const { query, filters, page = 1, limit = 20 } = searchQuery;

    const from = (page - 1) * limit;

    // Build Elasticsearch query
    const mustQueries: any[] = [];
    const filterQueries: any[] = [{ term: { is_published: true } }];

    // Text search
    if (query && query.trim()) {
      mustQueries.push({
        multi_match: {
          query: query,
          fields: [
            'title^3', // Boost title matches
            'title.standard^2',
            'description',
            'short_description^1.5',
            'tags^2',
            'objectives',
            'technology_stack',
            'instructor_name',
          ],
          type: 'best_fields',
          fuzziness: 'AUTO',
        },
      });
    }

    // Filters
    if (filters?.difficulty && filters.difficulty.length > 0) {
      filterQueries.push({
        terms: { difficulty: filters.difficulty },
      });
    }

    if (filters?.tags && filters.tags.length > 0) {
      filterQueries.push({
        terms: { tags: filters.tags },
      });
    }

    if (filters?.technologyStack && filters.technologyStack.length > 0) {
      filterQueries.push({
        terms: { 'technology_stack.keyword': filters.technologyStack },
      });
    }

    const esQuery = {
      from,
      size: limit,
      query: {
        bool: {
          must: mustQueries.length > 0 ? mustQueries : [{ match_all: {} }],
          filter: filterQueries,
        },
      },
      sort: [
        '_score', // Relevance score first
        { rating_average: { order: 'desc' } },
        { enrolled_count: { order: 'desc' } },
      ],
      highlight: {
        fields: {
          title: {},
          description: {},
          short_description: {},
        },
        pre_tags: ['<mark>'],
        post_tags: ['</mark>'],
      },
    };

    try {
      const result = await elasticsearch.search(COURSES_INDEX, esQuery);

      const courses = result.hits.hits.map((hit: any) => ({
        id: hit._id,
        score: hit._score,
        ...hit._source,
        highlights: hit.highlight,
      }));

      return {
        courses,
        pagination: {
          page,
          limit,
          total: result.hits.total.value,
          totalPages: Math.ceil(result.hits.total.value / limit),
        },
      };
    } catch (error) {
      logger.error('Search failed', { error, query: searchQuery });
      // Fallback to database search if Elasticsearch fails
      return this.fallbackSearch(searchQuery);
    }
  }

  /**
   * Autocomplete suggestions
   */
  async autocompleteCourses(query: string, limit: number = 5) {
    if (!query || query.trim().length < 2) {
      return [];
    }

    const esQuery = {
      size: limit,
      query: {
        bool: {
          must: [
            {
              multi_match: {
                query: query,
                fields: ['title^2', 'technology_stack', 'tags'],
                type: 'phrase_prefix',
              },
            },
            {
              term: { is_published: true },
            },
          ],
        },
      },
      _source: ['title', 'slug', 'technology_stack', 'difficulty'],
    };

    try {
      const result = await elasticsearch.search(COURSES_INDEX, esQuery);

      return result.hits.hits.map((hit: any) => ({
        id: hit._id,
        ...hit._source,
      }));
    } catch (error) {
      logger.error('Autocomplete failed', { error, query });
      return [];
    }
  }

  /**
   * Get related courses
   */
  async getRelatedCourses(courseId: string, limit: number = 5) {
    const course = await prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) {
      return [];
    }

    const esQuery = {
      size: limit,
      query: {
        bool: {
          must: [
            {
              more_like_this: {
                fields: ['title', 'description', 'tags', 'technology_stack'],
                like: [
                  {
                    _index: COURSES_INDEX,
                    _id: courseId,
                  },
                ],
                min_term_freq: 1,
                max_query_terms: 12,
              },
            },
            {
              term: { is_published: true },
            },
          ],
          must_not: [{ term: { _id: courseId } }],
        },
      },
      _source: ['title', 'slug', 'technology_stack', 'difficulty', 'rating_average', 'thumbnail_url'],
    };

    try {
      const result = await elasticsearch.search(COURSES_INDEX, esQuery);

      return result.hits.hits.map((hit: any) => ({
        id: hit._id,
        ...hit._source,
      }));
    } catch (error) {
      logger.error('Related courses search failed', { error, courseId });
      return [];
    }
  }

  /**
   * Fallback search using database
   */
  private async fallbackSearch(searchQuery: SearchQuery) {
    const { query, filters, page = 1, limit = 20 } = searchQuery;

    const where: any = { is_published: true };

    if (query) {
      where.OR = [
        { title: { contains: query, mode: 'insensitive' } },
        { description: { contains: query, mode: 'insensitive' } },
        { tags: { hasSome: [query] } },
      ];
    }

    if (filters?.difficulty && filters.difficulty.length > 0) {
      where.difficulty = { in: filters.difficulty };
    }

    if (filters?.tags && filters.tags.length > 0) {
      where.tags = { hasSome: filters.tags };
    }

    const [courses, total] = await Promise.all([
      prisma.course.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: [{ rating_average: 'desc' }, { enrolled_count: 'desc' }],
      }),
      prisma.course.count({ where }),
    ]);

    logger.warn('Used fallback database search', { query: searchQuery });

    return {
      courses,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}

export default new SearchService();
