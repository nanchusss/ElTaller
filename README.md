# Getting Started with Create React App

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

## Backend For Reservation Emails And Weekly Reports

This project includes a small API server in [server/index.js](server/index.js) for:
- storing pending reservations before checkout,
- receiving Stripe webhook confirmation (`checkout.session.completed`),
- emailing the owner when a reservation is paid,
- emailing customers when they leave a reservation pending,
- tracking visits by route,
- sending a weekly traffic report by email.

### Setup

1. Copy `.env.example` to `.env` and fill SMTP + Stripe values.
2. Install dependencies: `npm install`
3. Run frontend: `npm start`
4. Run backend (new terminal): `npm run server`

### Stripe Webhook

Point your Stripe webhook to:

`POST /api/stripe/webhook`

Use the signing secret in `STRIPE_WEBHOOK_SECRET`.

### Weekly Report

The server checks every hour and sends one report per week on Monday after 09:00 (server time).

You can also trigger it manually:

`POST /api/send-weekly-report-now`

Optional body:

`{ "token": "ADMIN_REPORT_TOKEN" }`

### Pending Reservation Reminder

If a reservation remains pending, the server can send a reminder email to the customer.

- Delay before reminder: `PENDING_REMINDER_DELAY_HOURS` (default `4`)
- Check frequency: `PENDING_REMINDER_CHECK_INTERVAL_MS` (default `1800000` = 30 min)

Manual trigger:

`POST /api/send-pending-reminders-now`

Optional body:

`{ "token": "ADMIN_REPORT_TOKEN" }`

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)
