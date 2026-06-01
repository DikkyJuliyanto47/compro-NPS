# Product Requirements Document (PRD)

# Admin Content Management System (CMS)

## Company Profile Website

---

# 1. Overview

The Company Profile Website requires an Admin Content Management System (CMS) that enables administrators to manage website content without modifying source code.

The CMS should allow administrators to create, update, and delete content, upload and manage images, and edit website descriptions through a secure dashboard.

---

# 2. Goals

The system must allow administrators to:

* Log in securely
* Create new content
* Edit existing content
* Delete content
* Upload images
* Delete images
* Update website descriptions
* Manage project portfolios
* Publish updates instantly on the public website

---

# 3. User Roles

## Administrator

The Administrator has full access to:

* Create content
* Read content
* Update content
* Delete content
* Upload images
* Delete images
* Manage projects
* Manage SEO settings
* Publish and unpublish content

---

# 4. Authentication

## Login System

### Features

* Secure Login
* Logout
* Protected Admin Routes
* Session Management
* Role-Based Access Control

### Login Fields

| Field    | Type     |
| -------- | -------- |
| Email    | Email    |
| Password | Password |

### Requirements

* Unauthorized users must be redirected to the login page.
* Passwords must be securely hashed.
* Session expiration should be configurable.

---

# 5. Admin Dashboard

## Dashboard Overview

Display key statistics:

* Total Content Sections
* Total Images
* Total Projects
* Last Updated Date

### Quick Actions

* Add New Content
* Upload Images
* Create Project
* Manage Website Settings

---

# 6. Content Management

Administrators must be able to manage all website content sections.

### Examples

* Home
* About Us
* Services
* Projects
* Vision & Mission
* Contact Information

---

## Content Fields

| Field          | Type              |
| -------------- | ----------------- |
| Title          | Text              |
| Slug           | Text              |
| Description    | Rich Text         |
| Featured Image | Image             |
| Status         | Draft / Published |
| Created At     | Timestamp         |
| Updated At     | Timestamp         |

---

## Content Actions

* Create
* Edit
* Delete
* Publish
* Unpublish

---

# 7. Rich Text Description Editor

Administrators must be able to edit website descriptions using a rich text editor.

### Features

* Headings (H1-H6)
* Bold
* Italic
* Underline
* Bullet Lists
* Numbered Lists
* Hyperlinks
* Image Embedding
* Text Alignment
* Code Blocks

### Requirement

Changes should be reflected immediately on the public website after saving.

---

# 8. Image Management

## Gallery Module

Administrators can manage all website images from a centralized gallery.

---

## Upload Image

### Features

* Drag & Drop Upload
* Multiple File Upload
* Image Preview
* Upload Progress Indicator

### Supported Formats

* JPG
* JPEG
* PNG
* WEBP

### File Size Limit

* Maximum 10 MB per image

---

## Image Metadata

| Field       | Type      |
| ----------- | --------- |
| Image File  | File      |
| Title       | Text      |
| Description | Text      |
| Alt Text    | Text      |
| Upload Date | Timestamp |

---

## Image Actions

* Upload
* View
* Edit Metadata
* Update Description
* Update Alt Text
* Delete Image

---

# 9. Project Portfolio Management

Administrators must be able to manage company projects.

---

## Project Fields

| Field               | Type              |
| ------------------- | ----------------- |
| Project Name        | Text              |
| Project Description | Rich Text         |
| Client Name         | Text              |
| Project Category    | Text              |
| Project Image       | Image             |
| Completion Year     | Number            |
| Status              | Published / Draft |

---

## Project Actions

* Create Project
* Edit Project
* Delete Project
* Publish Project
* Unpublish Project

---

# 10. Service Management

Administrators can manage company services.

### Service Fields

| Field         | Type       |
| ------------- | ---------- |
| Service Name  | Text       |
| Description   | Rich Text  |
| Service Icon  | Image/Icon |
| Display Order | Number     |

### Actions

* Create
* Edit
* Delete

---

# 11. SEO Management

Administrators must be able to manage SEO settings for every page.

### SEO Fields

| Field            | Type  |
| ---------------- | ----- |
| Meta Title       | Text  |
| Meta Description | Text  |
| Open Graph Image | Image |
| Keywords         | Text  |
| Canonical URL    | Text  |

---

# 12. Contact Information Management

Administrators must be able to update company contact information.

### Fields

* Company Name
* Address
* Email
* Phone Number
* WhatsApp Number
* Google Maps Link
* Social Media Links

---

# 13. Media Library

A centralized media repository for all uploaded files.

### Features

* Search Images
* Filter by Date
* Filter by Category
* Image Preview
* Reuse Existing Images Across Pages

---

# 14. Database Design

## users

```sql id="fowffu"
id
name
email
password
role
created_at
updated_at
```

## content_sections

```sql id="7ixcp0"
id
title
slug
description
featured_image
status
created_at
updated_at
```

## gallery_images

```sql id="w6a69z"
id
image_url
title
description
alt_text
created_at
updated_at
```

## projects

```sql id="fhhkce"
id
project_name
description
client_name
project_category
image_url
completion_year
status
created_at
updated_at
```

## services

```sql id="t0okkj"
id
service_name
description
icon
display_order
created_at
updated_at
```

## seo_settings

```sql id="4n5tvw"
id
page_slug
meta_title
meta_description
keywords
og_image
canonical_url
updated_at
```

---

# 15. Technical Requirements

## Frontend

* Next.js 15
* TypeScript
* Tailwind CSS
* ShadCN UI

## Backend

* Next.js Server Actions
* REST API or Server Actions

## Database

* PostgreSQL
* Supabase PostgreSQL

## Storage

* Supabase Storage

## Authentication

* NextAuth
  or
* Supabase Auth

---

# 16. Non-Functional Requirements

## Security

* Authentication Required
* Protected Routes
* Input Validation
* File Validation
* Secure Password Hashing
* CSRF Protection

## Performance

* Image Optimization
* Lazy Loading
* CDN Delivery
* Fast Content Retrieval

## SEO

* Editable Metadata
* Editable Alt Text
* Open Graph Support
* Sitemap Generation

## Responsiveness

* Desktop
* Tablet
* Mobile

---

# 17. Success Criteria

The project will be considered successful when administrators can:

✅ Log in securely

✅ Upload and delete images

✅ Create, edit, and delete content

✅ Manage project portfolios

✅ Update website descriptions

✅ Manage services

✅ Update SEO settings

✅ Update contact information

✅ Publish changes instantly

✅ Manage all company profile content without requiring code changes
