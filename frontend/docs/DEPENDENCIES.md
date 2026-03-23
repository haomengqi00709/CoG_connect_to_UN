# Frontend Dependencies Setup

## Required Dependencies

Run these commands in the `frontend/` directory:

```bash
# Navigate to frontend
cd frontend

# Install core dependencies
npm install axios react-router-dom

# Install Chart.js for visualizations
npm install chart.js react-chartjs-2

# Install Tailwind CSS for styling
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

## What Each Library Does

- **axios**: HTTP client for API calls
- **react-router-dom**: Navigation and routing
- **chart.js**: Charting library for data visualization
- **react-chartjs-2**: React wrapper for Chart.js
- **tailwindcss**: Utility-first CSS framework

## Configuration

After installation, the following files will need to be configured:
- `tailwind.config.js` - Tailwind configuration
- `src/index.css` - Import Tailwind directives

These will be created automatically by the setup.

---

**Note:** You can run these installations now, or I can continue creating the components and you can install them later when you're ready to run the app.
