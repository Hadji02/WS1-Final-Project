# Individual Reflection

For this project, I built a full-stack CRUD web application for the Barangay Document Services System. The application allows barangay officials to manage document requests through a React frontend and Express API, with the database hosted on Supabase. I implemented all CRUD operations for the document_request table, including a list view with search and filtering, detailed record viewing, and add/edit forms with validation.

The most challenging bug I encountered was during the PostgreSQL conversion from MySQL. The AUTO_INCREMENT syntax needed to be changed to SERIAL, and ENUM types had to be converted to VARCHAR with CHECK constraints. Additionally, the Supabase connection required using the transaction pooler URI with SSL settings for serverless deployment. I resolved this by carefully following the migration guide and testing each table creation individually in the Supabase SQL Editor.

Another significant challenge was implementing proper validation both on the client and server sides. I had to ensure that error messages from the server matched the field names in the frontend so users could see which fields needed correction. I solved this by creating a validation function that mirrored the server-side logic and mapping server error responses to the appropriate form fields.

If I were to do this project differently, I would implement React Query for better data fetching and caching, which would improve the user experience by reducing loading states. I would also add more comprehensive error boundary handling and implement automated testing for the API routes.

Team contribution:
- [Your Name]: 100%
- [Team Member 2]: [percentage]%
- [Team Member 3]: [percentage]%
