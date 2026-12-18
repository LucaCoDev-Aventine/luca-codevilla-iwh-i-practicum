const express = require('express');
const axios = require('axios');
const app = express();

app.set('view engine', 'pug');
app.use(express.static(__dirname + '/public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const PRIVATE_APP_ACCESS = process.env.PRIVATE_APP_ACCESS;

// TODO: ROUTE 1 - Create a new app.get route for the homepage to call your custom object data. Pass this data along to the front-end and create a new pug template in the views folder.

app.get('/', async (req, res) => {
    const vendors = 'https://api.hubapi.com/crm/objects/2026-09/2-258517338?properties=name,vendor_type,description_of_services';
    const headers = {
        Authorization: `Bearer ${PRIVATE_APP_ACCESS}`,
        'Content-Type': 'application/json'
    }
    try {
        const resp = await axios.get(vendors, { headers });
        const data = resp.data.results;

        res.render('homepage', { title: 'Vendors List', data });      
    } catch (error) {
        console.error(error);
    }
});

// TODO: ROUTE 2 - Create a new app.get route for the form to create or update new custom object data. Send this data along in the next route.

app.get('/update-cobj', async (req, res) => {

    const vendorTypes = 'https://api.hubapi.com/crm/properties/2026-09/2-258517338/vendor_type';
    const headers = {
        Authorization: `Bearer ${PRIVATE_APP_ACCESS}`,
        'Content-Type': 'application/json'
    }
    try {
        const resp = await axios.get(vendorTypes, { headers });
        const data = resp.data.options;
  
        res.render('updates', { title: 'Update Custom Object Form | Integrating With HubSpot I Practicum', data});      
    } catch (error) {
        console.error(error);
    }

});

// TODO: ROUTE 3 - Create a new app.post route for the custom objects form to create or update your custom object data. Once executed, redirect the user to the homepage.

app.post('/update-cobj', async (req, res) => {
    const formData = {
        properties : req.body
    };
    const createVendor = `https://api.hubapi.com/crm/objects/2026-09/2-258517338`;
    const headers = {
        Authorization: `Bearer ${PRIVATE_APP_ACCESS}`,
        'Content-Type': 'application/json'
    };

    try { 
        const rest = await axios.post(createVendor, formData, { headers } );
        console.log(res);
        res.redirect('/');
    } catch(err) {
        console.error(err);
    }
});

// * Localhost
app.listen(3000, () => console.log('Listening on http://localhost:3000'));