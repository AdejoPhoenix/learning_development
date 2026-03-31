# 🌐 Page Access Guide - SecureCode Academy

## 🚀 Starting the Application

### Step 1: Start the Frontend

```bash
cd frontend/web-app
npm run dev
```

Wait for the message: **"Ready on http://localhost:3000"**

### Step 2: Open Your Browser

Navigate to: **http://localhost:3000**

---

## 📄 All Available Pages

### 1. 🏠 Landing Page
**URL**: http://localhost:3000

- Homepage with platform overview
- Call-to-action buttons
- Feature highlights

### 2. 🔐 Authentication Pages

**Login**: http://localhost:3000/auth/login
- Email and password login
- "Remember me" option
- Link to register
- Link to forgot password

**Register**: http://localhost:3000/auth/register
- Create new account
- Email, username, password fields
- Link back to login

**Forgot Password**: http://localhost:3000/auth/forgot-password
- Request password reset link
- Email input
- Success confirmation message
- Instructions for checking email

**Reset Password**: http://localhost:3000/auth/reset-password?token=xxx
- Set new password form
- Password strength requirements
- Password confirmation
- Show/hide password toggle
- Success message with auto-redirect to login

### 3. 🎯 Challenges Pages

**Challenges List**: http://localhost:3000/challenges
- Browse all security challenges
- Search functionality
- Filter by difficulty (beginner, intermediate, advanced, expert)
- Filter by category (SQL injection, XSS, etc.)
- Stats cards: total challenges, completed, XP, global rank

**Challenge Detail**: http://localhost:3000/challenges/1
- Full challenge description
- Monaco code editor
- Submit solution button
- Test results display
- Hint system (unlock with XP)
- Challenge stats sidebar

### 4. 📚 Courses Pages

**Courses List**: http://localhost:3000/courses
- Browse all courses
- Search functionality
- Filter by level (beginner, intermediate, advanced)
- Filter by category
- Course cards with ratings, duration, enrollment status
- Progress bars for enrolled courses

**Course Player**: http://localhost:3000/courses/1
- Video player
- Module navigation sidebar
- Lesson list (expandable/collapsible)
- Progress tracking
- Mark lesson complete
- Tabs: Overview, Transcript, Notes, Resources

### 5. 👤 Profile Page
**URL**: http://localhost:3000/profile

**4 Tabs**:
1. **Overview Tab**
   - XP, level, current streak
   - Performance stats (challenges, success rate, courses, study time)
   - Streak stats
   - Skill progress bars

2. **Badges Tab**
   - Badge collection grid
   - Rarity indicators (common, uncommon, rare, epic, legendary)
   - Earned dates

3. **Achievements Tab**
   - Achievement cards with progress bars
   - Completion status
   - Category labels

4. **Activity Tab**
   - Recent activity timeline
   - Event types with icons
   - Timestamps

### 6. 🏆 Leaderboard Page
**URL**: http://localhost:3000/leaderboard

- **Time Period Filters**: Daily, Weekly, Monthly, All-Time
- **Leaderboard Types**: Total XP, Challenges, Streaks
- **Top 3 Podium** with special styling
- **Your Rank Card** at the top
- **User Search** functionality
- **Full Rankings List** with avatars and stats

---

## 🎨 Testing Features

### Search Functionality
- **Challenges**: Search by title/description
- **Courses**: Search by course name
- **Leaderboard**: Search by username

### Filters
- **Challenges**: Difficulty + Category
- **Courses**: Level + Category  
- **Leaderboard**: Time period + Type

### Interactive Elements
- **Code Editor**: Write and edit code (Challenge Detail)
- **Video Player**: Play/pause, volume, fullscreen (Course Player)
- **Tabs**: Switch between content sections (Profile, Course Player)
- **Expandable Modules**: Click to expand/collapse (Course Player)

### State Management
- **Loading States**: Spinners while data loads
- **Empty States**: Helpful messages when no data
- **Error States**: Error messages when something fails

### Theme
- **Dark Mode Toggle**: Usually in navigation bar
- All pages support light/dark themes

---

## 🎯 Quick Test Flow

### Test Authentication
1. Go to http://localhost:3000/auth/register
2. Fill in registration form
3. Go to http://localhost:3000/auth/login
4. Try login
5. Click "Forgot password?" link
6. Enter email and request password reset
7. See success message (in production, check email for reset link)
8. Test password reset at http://localhost:3000/auth/reset-password?token=test-token

### Test Challenges
1. Go to http://localhost:3000/challenges
2. Try search: type "SQL"
3. Try filters: select "intermediate" difficulty
4. Click "Start Challenge" on any card
5. See the code editor and challenge details
6. Try submitting a solution

### Test Courses
1. Go to http://localhost:3000/courses
2. Browse course cards
3. Click "View Course" or "Continue Learning"
4. See video player and module navigation
5. Try clicking on different lessons
6. Expand/collapse modules

### Test Profile
1. Go to http://localhost:3000/profile
2. Check Overview tab (stats, streaks, skills)
3. Click Badges tab (see badge collection)
4. Click Achievements tab (see progress bars)
5. Click Activity tab (see timeline)

### Test Leaderboard
1. Go to http://localhost:3000/leaderboard
2. Switch time periods (Daily, Weekly, Monthly, All-Time)
3. Switch leaderboard types (XP, Challenges, Streaks)
4. Try searching for a user
5. See top 3 podium and full rankings

---

## 📱 Responsive Testing

Test on different screen sizes:
- **Desktop**: 1920x1080+ (full 3-column layouts)
- **Tablet**: 768px-1024px (2-column grids)
- **Mobile**: <768px (single column, stacked)

Use browser DevTools to toggle device sizes!

---

## 🔗 Quick Links Summary

```
Landing:            http://localhost:3000
Login:              http://localhost:3000/auth/login
Register:           http://localhost:3000/auth/register
Forgot Password:    http://localhost:3000/auth/forgot-password
Reset Password:     http://localhost:3000/auth/reset-password?token=xxx
Challenges List:    http://localhost:3000/challenges
Challenge Detail:   http://localhost:3000/challenges/1
Courses List:       http://localhost:3000/courses
Course Player:      http://localhost:3000/courses/1
Profile:            http://localhost:3000/profile
Leaderboard:        http://localhost:3000/leaderboard
```

---

## 💡 Tips

1. **Navigation Bar**: Use the nav bar to move between pages
2. **Mock Data**: All pages use mock data, so everything works offline
3. **Refresh**: If something doesn't load, refresh the page
4. **Console**: Open browser DevTools (F12) to see API calls and errors
5. **Hot Reload**: Changes to code auto-reload the page

---

## 🎉 What to Test

✅ All pages load correctly  
✅ Navigation between pages works  
✅ Search and filters function  
✅ Interactive elements respond (buttons, inputs, tabs)  
✅ Loading states show and hide  
✅ Responsive design adapts to screen size  
✅ Dark mode toggles properly  
✅ Mock data displays correctly  
✅ UI components render properly  
✅ No console errors

---

**Enjoy exploring your SecureCode Academy application!** 🚀
