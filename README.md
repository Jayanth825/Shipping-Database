# Import/Export Shipping Management System

This is a shipping management web app I built to manage import/export operations - clients, shipments, cargo, invoices and payments. Started off as a SQL Server based project and later migrated the whole thing to Supabase so it could actually be hosted and used by multiple people at once, each with their own login and their own data.

Live link: https://shipping-database.vercel.app/

## What it does

- Users sign up and log in (email/password or Google)
- Each user manages their own clients, shipments, cargo, invoices and payments
- Shared reference data like countries, ports and carriers is visible to everyone but can only be edited by admins
- Row Level Security makes sure no user can ever see another user's data, even if they try to call the API directly
- Shipment tracking page that shows status history for a given shipment
- Dashboard with basic stats - total shipments, pending shipments, clients, unpaid invoices

## Technologies used and how they connect

- Frontend: plain HTML, CSS and JavaScript, no framework
- Database and backend: Supabase (PostgreSQL + built in Auth + Row Level Security)
- Hosting: Vercel, deployed as a static site since there's no custom backend server anymore
- Version control: Git and GitHub

The frontend talks directly to Supabase using the supabase-js client library. There's no custom backend API in between - the browser calls Supabase directly for auth and for all the CRUD operations on clients, shipments, cargo, invoices, payments, ports, countries and carriers. Row Level Security policies on the database handle permissions instead of writing that logic manually in a backend.

Originally this was built with a Node.js and Express backend connecting to Microsoft SQL Server on my own machine. That meant the data only existed on my PC and nobody else could use the app. I migrated the whole thing over to Supabase so the data lives in the cloud and anyone can sign up and use it from the live link above.

## Challenges I faced and how I got through them

There were also smaller bugs along the way - empty date fields being sent as empty strings instead of null, which Postgres rejects, a foreign key error when trying to create a payment against an invoice that didn't actually exist yet, and a Row Level Security policy blocking inserts on the carriers table because I'd only set up a read policy for it, not an insert policy.

Most of these I debugged by reading the actual error messages in the browser console and in Supabase's logs rather than guessing, which turned out to be the fastest way to figure out what was actually wrong at each step.

## What I learned

Working through this taught me how relational databases handle permissions and constraints at the database level rather than just in application code, the difference between SQL Server and PostgreSQL, how authentication and Row Level Security work together in Supabase, and generally how to debug a real application by tracing an error back to its actual cause instead of assuming what's wrong.

## Author

Jayanth Gudey
GitHub: https://github.com/Jayanth825
