import { pgTable, text, timestamp, boolean } from 'drizzle-orm/pg-core'

export const users = pgTable('user', {
  id: text('id').primaryKey(), name: text('name').notNull(), email: text('email').notNull(),
  emailVerified: boolean('emailVerified').notNull(), role: text('role').notNull(),
})
export const contents = pgTable('contents', {
  id: text('id').primaryKey(), title: text('title').notNull(), description: text('description').notNull(), type: text('type').notNull(), source: text('source'), track: text('track').notNull(), category: text('category').notNull(), level: text('level').notNull(), visibility: text('visibility').notNull(), createdAt: timestamp('created_at').notNull(),
})
export const access = pgTable('content_access', { id: text('id').primaryKey(), userId: text('user_id').notNull(), contentId: text('content_id').notNull(), createdAt: timestamp('created_at').notNull() })
export const messages = pgTable('student_messages', { id: text('id').primaryKey(), userId: text('user_id').notNull(), body: text('body').notNull(), createdAt: timestamp('created_at').notNull() })
export const materials = pgTable('student_materials', { id: text('id').primaryKey(), userId: text('user_id').notNull(), title: text('title').notNull(), kind: text('kind').notNull(), source: text('source').notNull(), createdAt: timestamp('created_at').notNull() })
