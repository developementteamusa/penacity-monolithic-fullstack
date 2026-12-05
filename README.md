# Penacity — JavaScript full-stack redesign

Independent redesign concept, not an official Penacity website. Original shield-inspired branding and generated illustrative portraits require approval before public launch.

## Architecture
Next.js 15 App Router, React, Tailwind, Lucide, native MongoDB driver, Zod validation and Next.js server-side route handlers. No Python backend, FastAPI, Docker or API_BASE_URL is required. Existing pages, form fields, image assets and favicon are retained.

POST /api/forms/careers → career_applications
POST /api/forms/quote → quote_requests
POST /api/forms/contact → contact_messages
GET /api/health → database connectivity check

## Local Windows setup
Use Node.js 22 (or compatible Node 20.19+). In frontend:
```powershell
npm ci
Copy-Item .env.example .env.local
```
Edit frontend/.env.local locally:
```
MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@YOUR_CLUSTER.mongodb.net/
MONGODB_DATABASE=penacity
```
Use your actual credentials and URI-encode special characters. Never commit the file.
Stop the old Python server; run npm run dev and open http://localhost:3000.
Visit http://localhost:3000/api/health and test each form with dummy values.
Run npm test and npm run build.

## Amplify Hosting deployment
Keep frontend as the monorepo root, platform WEB_COMPUTE, Next.js build artifacts .next. Use Node 22.
1. In AWS Secrets Manager, create a secret (Other type of secret, plaintext), containing ONLY the MongoDB URI, named penacity/production/mongodb-uri. Copy its complete ARN.
2. Create an IAM role for Amplify SSR Compute following https://docs.aws.amazon.com/amplify/hosting/userguide/amplify-SSR-compute-role.html. Attach permission secretsmanager:GetSecretValue on that exact ARN; if a customer-managed KMS key encrypts the secret, grant kms:Decrypt scoped to the key. Associate the role with your deployed branch in Amplify App settings > IAM roles > Compute role. Restrict trust to your app/account per AWS guidance and avoid granting secret access to untrusted preview branches.
3. Amplify Hosting > Environment variables: AMPLIFY_MONOREPO_APP_ROOT=frontend, AMPLIFY_DIFF_DEPLOY=false, MONGODB_DATABASE=penacity, MONGODB_SECRET_ARN=<actual secret ARN>. Remove API_BASE_URL and the old MONGODB_URI from Amplify. The build spec writes only non-secret config to .env.production.
4. MongoDB Atlas must permit traffic from the running Amplify compute environment, not the build machine. Amplify managed compute does not guarantee a stable outbound IP; use an approved network connectivity design. Do not permanently allow all IPs. If your Atlas tier/network cannot accommodate secure connectivity, evaluate a backend with controlled egress or a compatible managed database path.
5. Push to the branch connected to Amplify (master in the screenshot). Verify deployment, /api/health, then submit dummy records and inspect the three existing MongoDB collections. No database migration is necessary.
6. Before public launch, add rate limiting/bot protection, approved legal policies, retention/access controls, monitoring and backups. Rotate the MongoDB password if previously exposed in screenshots or artifacts.

## Migration
Replace the frontend with this frontend, use the new root amplify.yml and .gitignore, and remove the old backend directory from your active repository after backing up any uncommitted custom changes. Stop the old Python process. Do not copy .env from this archive; it contains no credentials. Existing MongoDB data is unchanged.

## Verification
Unit tests use an injected fake database to verify collection routing, consent, honeypot, invalid URLs, request size, unsupported form, and storage error handling. A real Atlas connection and AWS deployment require configured credentials and network access.
