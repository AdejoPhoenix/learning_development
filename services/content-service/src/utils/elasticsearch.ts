import { Client } from '@elastic/elasticsearch';
import { config } from '../config/env';
import logger from './logger';

class ElasticsearchClient {
  private static instance: Client;
  private static isConnected: boolean = false;

  private constructor() {}

  public static getInstance(): Client {
    if (!ElasticsearchClient.instance) {
      const clientConfig: any = {
        node: config.elasticsearchNode,
      };

      if (config.elasticsearchUsername && config.elasticsearchPassword) {
        clientConfig.auth = {
          username: config.elasticsearchUsername,
          password: config.elasticsearchPassword,
        };
      }

      ElasticsearchClient.instance = new Client(clientConfig);

      logger.info('Elasticsearch client initialized', {
        node: config.elasticsearchNode,
      });
    }

    return ElasticsearchClient.instance;
  }

  public static async createIndex(indexName: string, mapping: any): Promise<void> {
    const client = ElasticsearchClient.getInstance();

    try {
      const exists = await client.indices.exists({ index: indexName });

      if (!exists) {
        await client.indices.create({
          index: indexName,
          body: {
            settings: {
              number_of_shards: 1,
              number_of_replicas: 1,
              analysis: {
                analyzer: {
                  autocomplete: {
                    type: 'custom',
                    tokenizer: 'standard',
                    filter: ['lowercase', 'autocomplete_filter'],
                  },
                },
                filter: {
                  autocomplete_filter: {
                    type: 'edge_ngram',
                    min_gram: 2,
                    max_gram: 20,
                  },
                },
              },
            },
            mappings: mapping,
          },
        });

        logger.info('Elasticsearch index created', { indexName });
      }
    } catch (error) {
      logger.error('Failed to create Elasticsearch index', { error, indexName });
      throw error;
    }
  }

  public static async indexDocument(
    indexName: string,
    id: string,
    document: any
  ): Promise<void> {
    const client = ElasticsearchClient.getInstance();

    try {
      await client.index({
        index: indexName,
        id,
        body: document,
        refresh: 'wait_for',
      });

      logger.debug('Document indexed', { indexName, id });
    } catch (error) {
      logger.error('Failed to index document', { error, indexName, id });
      throw error;
    }
  }

  public static async updateDocument(
    indexName: string,
    id: string,
    document: any
  ): Promise<void> {
    const client = ElasticsearchClient.getInstance();

    try {
      await client.update({
        index: indexName,
        id,
        body: {
          doc: document,
        },
        refresh: 'wait_for',
      });

      logger.debug('Document updated', { indexName, id });
    } catch (error) {
      logger.error('Failed to update document', { error, indexName, id });
      throw error;
    }
  }

  public static async deleteDocument(indexName: string, id: string): Promise<void> {
    const client = ElasticsearchClient.getInstance();

    try {
      await client.delete({
        index: indexName,
        id,
        refresh: 'wait_for',
      });

      logger.debug('Document deleted', { indexName, id });
    } catch (error) {
      logger.error('Failed to delete document', { error, indexName, id });
      // Don't throw error if document doesn't exist
      if (error instanceof Error && !error.message.includes('not_found')) {
        throw error;
      }
    }
  }

  public static async search(indexName: string, query: any): Promise<any> {
    const client = ElasticsearchClient.getInstance();

    try {
      const result = await client.search({
        index: indexName,
        body: query,
      });

      return result;
    } catch (error) {
      logger.error('Search failed', { error, indexName });
      throw error;
    }
  }

  public static async healthCheck(): Promise<boolean> {
    try {
      const client = ElasticsearchClient.getInstance();
      const health = await client.cluster.health();

      ElasticsearchClient.isConnected = health.status !== 'red';

      return ElasticsearchClient.isConnected;
    } catch (error) {
      logger.error('Elasticsearch health check failed', { error });
      ElasticsearchClient.isConnected = false;
      return false;
    }
  }

  public static async bulkIndex(indexName: string, documents: { id: string; doc: any }[]): Promise<void> {
    const client = ElasticsearchClient.getInstance();

    const body = documents.flatMap(({ id, doc }) => [
      { index: { _index: indexName, _id: id } },
      doc,
    ]);

    try {
      const result = await client.bulk({
        body,
        refresh: 'wait_for',
      });

      if (result.errors) {
        logger.error('Bulk index had errors', { errors: result.items });
      } else {
        logger.info('Bulk index successful', { count: documents.length, indexName });
      }
    } catch (error) {
      logger.error('Bulk index failed', { error, indexName });
      throw error;
    }
  }
}

export const elasticsearch = ElasticsearchClient;
export default ElasticsearchClient;
