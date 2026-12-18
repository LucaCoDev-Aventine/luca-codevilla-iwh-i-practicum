const express = require('express');
const axios = require('axios');
const app = express();

app.set('view engine', 'pug');
app.use(express.static(__dirname + '/public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const PRIVATE_APP_ACCESS = process.env.PRIVATE_APP_ACCESS;
const BASE = 'https://api.hubapi.com/crm/objects/2026-09/2-258517338';
const headers = {
  Authorization: `Bearer ${PRIVATE_APP_ACCESS}`,
  'Content-Type': 'application/json'
};

// Simple error handling for routes
function handleError(res, err, message = 'Something went wrong. Please try again.') {
  console.error(message, err.response?.status, err.response?.data || err.message);
  res.status(err.response?.status || 500).send(message);
}

// TODO: ROUTE 1 - Create a new app.get route for the homepage to call your custom object data. Pass this data along to the front-end and create a new pug template in the views folder.

app.get('/', async (req, res) => {
    const vendors = `${BASE}?properties=name,vendor_type,description_of_services`;

    try {
        const resp = await axios.get(vendors, { headers });
        const data = resp.data.results;

        console.log(data)
        res.render('homepage', { title: 'Vendors List', data });      
    } catch (err) {
        handleError(res, err, 'Could not load vendors.');
    }
});

// TODO: ROUTE 2 - Create a new app.get route for the form to create or update new custom object data. Send this data along in the next route.

app.get('/update-cobj', async (req, res) => {

    const vendorTypes = 'https://api.hubapi.com/crm/properties/2026-09/2-258517338/vendor_type';

    try {
        const resp = await axios.get(vendorTypes, { headers });
        const data = resp.data.options;
  
        res.render('updates', { title: 'Update Custom Object Form | Integrating With HubSpot I Practicum', data});      
    } catch (err) {
        handleError(res, err, 'Could not load form data.');
    }

});

// TODO: ROUTE 3 - Create a new app.post route for the custom objects form to create or update your custom object data. Once executed, redirect the user to the homepage.

app.post('/update-cobj', async (req, res) => {
  const { name, vendor_type, description_of_services } = req.body;

  if (!name || !name.trim()) {
    return res.status(400).send('Vendor name is required.');
  }

  const properties = { name: name.trim(), vendor_type, description_of_services };

  try {
    // Look for an existing vendor with this name
    const search = await axios.post(`${BASE}/search`, {
      filterGroups: [{ filters: [{ propertyName: 'name', operator: 'EQ', value: properties.name }] }],
      limit: 1
    }, { headers });

    const existing = search.data.results[0];

    if (existing) {
        console.log('record already exists, updating')
      await axios.patch(`${BASE}/${existing.id}`, { properties }, { headers });
    } else {
      await axios.post(BASE, { properties }, { headers });
    }

    res.redirect('/');
  } catch (err) {
    handleError(res, err, 'Could not save the vendor. Please try again.');
  }
});

// * Localhost
app.listen(3000, () => console.log('Listening on http://localhost:3000'));