# Individual Reflection

Name: Hadji Jamil P. Tanog

For this project, I built a full-stack CRUD web application for the Barangay Document Services System. The application allows barangay officials to manage document requests through a React frontend and Express API, with the database hosted on Supabase. I implemented all CRUD operations for the document_request table, including a list view with search and filtering, detailed record viewing, and add/edit forms with validation.

The most challenging bug I encountered was during the PostgreSQL conversion from MySQL. The AUTO_INCREMENT syntax needed to be changed to SERIAL, and ENUM types had to be converted to VARCHAR with CHECK constraints. Additionally, the Supabase connection required using the transaction pooler URI with SSL settings for serverless deployment. I resolved this by carefully following the migration guide and testing each table creation individually in the Supabase SQL Editor.

Another significant challenge was implementing proper validation both on the client and server sides. I had to ensure that error messages from the server matched the field names in the frontend so users could see which fields needed correction. I solved this by creating a validation function that mirrored the server-side logic and mapping server error responses to the appropriate form fields.

If I were to do this project differently, I would implement React Query for better data fetching and caching, which would improve the user experience by reducing loading states. I would also add more comprehensive error boundary handling and implement automated testing for the API routes.

# Individual Reflection 2

Name: Christoph Lico B. Pesimo

For this project, I contributed to building the full-stack web application for the Barangay Document Services System. I helped implement the React frontend components, including the document request list with search and filtering functionality, the detail view page, and the add/edit forms. I also worked on integrating the frontend with the Express API to ensure proper data flow and error handling.

The most challenging part of the project was setting up the database connection between the Express server and Supabase. We encountered several issues with environment variables not being loaded correctly, which caused the server to repeatedly try connecting to localhost instead of the cloud database. We resolved this by ensuring dotenv was imported at the correct position in the code and that the .env file had the proper variable name format (DATABASE_URL=...). Another challenge was handling data type conversions between the database and the frontend, particularly with decimal values coming as strings from PostgreSQL, which we fixed by adding parseFloat() conversions.

If I were to do this project differently, I would implement React Query for better state management and data caching, which would improve the user experience with fewer loading states. I would also add more comprehensive unit tests for the API routes and form validation logic to catch edge cases earlier in development.