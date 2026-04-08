console.log('APP.JS LOADED - version check');
const express = require('express');
const cors = require('cors');
const path = require('path');
const routes = require('./routes/index');
const propertyRoutes = require('./routes/properties');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));
app.use((req, res, next) => { console.log(`[${req.method}] ${req.path}`); next(); });

app.use('/api', routes);
app.use('/api/properties', propertyRoutes);

module.exports = app;
