const express = require('express');
const router = express.Router();
const { auth, senderOnly } = require('../middleware/auth');
const Parcel = require('../models/Parcel');
const Notification = require('../models/Notification');

// Generate tracking code
const generateTrackingCode = () => {
  return 'CEX' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substr(2, 5).toUpperCase();
};

// Create parcel (Sender)
router.post('/', auth, senderOnly, async (req, res) => {
  try {
    const { receiverName, receiverPhone, receiverAddress, receiverEmail, weight, dimensions, content, pickupLocation, deliveryLocation, cost } = req.body;

    const trackingCode = generateTrackingCode();

    const parcel = new Parcel({
      trackingCode,
      sender: req.user.id,
      receiverName,
      receiverPhone,
      receiverAddress,
      receiverEmail,
      weight,
      dimensions,
      content,
      pickupLocation,
      deliveryLocation,
      cost
    });

    await parcel.save();

    res.status(201).json({ 
      message: 'Parcel created successfully',
      parcel,
      trackingCode
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get parcel by tracking code
router.get('/track/:trackingCode', async (req, res) => {
  try {
    const parcel = await Parcel.findOne({ trackingCode: req.params.trackingCode })
      .populate('sender', 'name email phone')
      .populate('driver', 'name phone');

    if (!parcel) {
      return res.status(404).json({ message: 'Parcel not found' });
    }

    res.json(parcel);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get sender's parcels
router.get('/sender/list', auth, senderOnly, async (req, res) => {
  try {
    const parcels = await Parcel.find({ sender: req.user.id })
      .populate('driver', 'name phone');

    res.json(parcels);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all parcels (Admin/Driver)
router.get('/', auth, async (req, res) => {
  try {
    let query = {};
    
    if (req.user.role === 'driver') {
      query = { $or: [{ driver: req.user.id }, { status: 'pending' }] };
    }

    const parcels = await Parcel.find(query)
      .populate('sender', 'name email phone')
      .populate('driver', 'name phone');

    res.json(parcels);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get parcel by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const parcel = await Parcel.findById(req.params.id)
      .populate('sender', 'name email phone')
      .populate('driver', 'name phone');

    if (!parcel) {
      return res.status(404).json({ message: 'Parcel not found' });
    }

    res.json(parcel);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update parcel status
router.put('/:id/status', auth, async (req, res) => {
  try {
    const { status } = req.body;
    const parcel = await Parcel.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('driver', 'name phone');

    // Create notification
    const notification = new Notification({
      recipient: parcel.sender,
      type: `parcel-${status}`,
      title: `Parcel ${status}`,
      message: `Your parcel ${parcel.trackingCode} is now ${status}`,
      parcel: parcel._id
    });

    await notification.save();

    // Emit socket event
    const io = req.app.get('io');
    io.emit('parcel-status-update', { parcelId: parcel._id, status, trackingCode: parcel.trackingCode });

    res.json(parcel);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get address suggestions with landmarks and driver notes
router.get('/suggestions/addresses', (req, res) => {
  const { query } = req.query;

  if (!query || query.length < 2) {
    return res.json([]);
  }

  const addresses = [
    // Cebu City - Cogon / Pardo
    {
      standardized: 'Cogon, Pardo, Cebu City, 6000',
      landmark: 'Near N. Bacalso Avenue',
      district: 'South District',
      driverNote: 'Cogon Pardo - busy commercial area, traffic during peak hours'
    },
    {
      standardized: 'Real Street, Cogon, Cebu City, 6000',
      landmark: 'Near Cogon Market',
      district: 'South District',
      driverNote: 'Real Street Cogon - residential area, accessible via N. Bacalso'
    },
    {
      standardized: 'N. Bacalso Avenue, Cogon, Cebu City, 6000',
      landmark: 'Near Cogon Ramos Barangay Hall',
      district: 'South District',
      driverNote: 'N. Bacalso Cogon - main road, watch for heavy traffic and street vendors'
    },

    // Cebu City - Lahug (North Uptown)
    {
      standardized: 'Justice Avenue, Lahug, Cebu City, 6000',
      landmark: 'Near IT Park',
      district: 'North District',
      driverNote: 'Lahug IT Park area - upscale residential, gated communities'
    },
    {
      standardized: 'Lahug, Cebu City, 6000',
      landmark: 'Near JY Square',
      district: 'North District',
      driverNote: 'Lahug - commercial and residential mix, near shopping centers'
    },
    {
      standardized: 'Luz Banilad Road, Lahug, Cebu City, 6000',
      landmark: 'Near Gaisano Lahug',
      district: 'North District',
      driverNote: 'Luz Banilad Road Lahug - busy commercial corridor'
    },
    {
      standardized: 'Apas, Lahug, Cebu City, 6000',
      landmark: 'Near IT Park area',
      district: 'North District',
      driverNote: 'Apas Lahug - residential, near commercial establishments'
    },
    {
      standardized: 'San Roque, Lahug, Cebu City, 6000',
      landmark: 'Near Lahug Commercial Area',
      district: 'North District',
      driverNote: 'San Roque Lahug - mixed residential and commercial'
    },

    // Cebu City - Banilad (Country Mall Side - Cebu City)
    {
      standardized: 'Banilad, Cebu City, 6000',
      landmark: 'Near Country Mall (Cebu City side)',
      district: 'North District',
      driverNote: 'IMPORTANT: Cebu City Banilad (near Country Mall) - NOT Mandaue Banilad. Upscale residential area.'
    },
    {
      standardized: 'Mindanao Avenue, Banilad, Cebu City, 6000',
      landmark: 'Near UC (Cebu City side)',
      district: 'North District',
      driverNote: 'Mindanao Avenue Banilad - Cebu City side near University of Cebu'
    },
    {
      standardized: 'Villa Aurora Road, Banilad, Cebu City, 6000',
      landmark: 'Near Country Mall',
      district: 'North District',
      driverNote: 'Villa Aurora Banilad - Cebu City side, residential enclave'
    },
    {
      standardized: 'Banilad Town Center, Banilad, Cebu City, 6000',
      landmark: 'Near BTC',
      district: 'North District',
      driverNote: 'Banilad Town Center - commercial hub'
    },
    {
      standardized: 'The Lounge, Banilad, Cebu City, 6000',
      landmark: 'Near Banilad Commercial',
      district: 'North District',
      driverNote: 'The Lounge Banilad - residential area near malls'
    },
    {
      standardized: 'Gaisano Grand Mall Area, Banilad, Cebu City, 6000',
      landmark: 'Near Gaisano Grand',
      district: 'North District',
      driverNote: 'Gaisano Grand Banilad - high-density commercial area'
    },

    // Cebu City - Mabolo (SM City Area)
    {
      standardized: 'Mabolo, Cebu City, 6000',
      landmark: 'Near SM City Cebu',
      district: 'North District',
      driverNote: 'Mabolo - major commercial hub, heavy traffic near SM City'
    },
    {
      standardized: 'N. Bacalso Avenue, Mabolo, Cebu City, 6000',
      landmark: 'Near Castle Peak',
      district: 'North District',
      driverNote: 'N. Bacalso Mabolo - main thoroughfare, watch for congestion'
    },
    {
      standardized: 'Gaisano Mabolo Area, Mabolo, Cebu City, 6000',
      landmark: 'Near Gaisano Mabolo',
      district: 'North District',
      driverNote: 'Gaisano Mabolo area - commercial district, check building names carefully'
    },
    {
      standardized: 'Subangdaku, Mabolo, Cebu City, 6000',
      landmark: 'Near Mabolo Market',
      district: 'North District',
      driverNote: 'Subangdaku Mabolo - busy street area'
    },
    {
      standardized: 'Osmeña Boulevard, Mabolo, Cebu City, 6000',
      landmark: 'Near Mabolo Commercial',
      district: 'North District',
      driverNote: 'Osmeña Boulevard Mabolo - main downtown connector'
    },

    // Cebu City - Talamban (USC Area)
    {
      standardized: 'Talamban, Cebu City, 6000',
      landmark: 'Near USC-TC Campus',
      district: 'North District',
      driverNote: 'Talamban - upscale residential, near universities and malls'
    },
    {
      standardized: 'Talamban School Area, Talamban, Cebu City, 6000',
      landmark: 'Near Gaisano Grand',
      district: 'North District',
      driverNote: 'Talamban School area - residential, peaceful neighborhood'
    },
    {
      standardized: 'Punta Princesa Road, Talamban, Cebu City, 6000',
      landmark: 'Near Talamban Market',
      district: 'North District',
      driverNote: 'Punta Princesa Talamban - coastal residential area'
    },
    {
      standardized: 'Salinas Drive, Talamban, Cebu City, 6000',
      landmark: 'Near Talamban Residential',
      district: 'North District',
      driverNote: 'Salinas Drive Talamban - upscale residential'
    },
    {
      standardized: 'Sudlon, Talamban, Cebu City, 6000',
      landmark: 'Near Talamban Hills',
      district: 'North District',
      driverNote: 'Sudlon Talamban - elevated residential area'
    },

    // Cebu City - Busay (Mountain Area)
    {
      standardized: 'Busay, Cebu City, 6000',
      landmark: 'Near Footing Road',
      district: 'North District',
      driverNote: 'Busay - uphill residential area, hilly terrain, accessible via Footing'
    },
    {
      standardized: 'Busay Hills, Busay, Cebu City, 6000',
      landmark: 'Near Busay Market',
      district: 'North District',
      driverNote: 'Busay Hills - elevated area, watch for steep roads'
    },
    {
      standardized: 'Footing Road, Busay, Cebu City, 6000',
      landmark: 'Near Busay Barangay Hall',
      district: 'North District',
      driverNote: 'Footing Road Busay - main access road, residential'
    },
    {
      standardized: 'Kinalumasan, Busay, Cebu City, 6000',
      landmark: 'Near Busay Heights',
      district: 'North District',
      driverNote: 'Kinalumasan Busay - elevated residential area'
    },

    // Cebu City - Kasambagan
    {
      standardized: 'Kasambagan, Cebu City, 6000',
      landmark: 'Near Kasambagan Market',
      district: 'North District',
      driverNote: 'Kasambagan - residential area, accessible from main roads'
    },
    {
      standardized: 'Kasambagan Barangay Hall, Kasambagan, Cebu City, 6000',
      landmark: 'Near Kasambagan Market',
      district: 'North District',
      driverNote: 'Kasambagan Hall area - local government center'
    },

    // Cebu City - Kamputhaw (Port Area)
    {
      standardized: 'Kamputhaw, Cebu City, 6000',
      landmark: 'Near Port Area',
      district: 'South District',
      driverNote: 'Kamputhaw - port/waterfront area, industrial zone'
    },
    {
      standardized: 'Marina Way, Kamputhaw, Cebu City, 6000',
      landmark: 'Near Kamputhaw Wharf',
      district: 'South District',
      driverNote: 'Marina Way Kamputhaw - commercial port area, watch for heavy vehicles'
    },

    // Cebu City - Guadalupe
    {
      standardized: 'Guadalupe, Cebu City, 6000',
      landmark: 'Near Guadalupe Church',
      district: 'South District',
      driverNote: 'Guadalupe - residential area, church landmark visible from main road'
    },
    {
      standardized: 'Guadalupe Barangay Hall, Guadalupe, Cebu City, 6000',
      landmark: 'Near Guadalupe Market',
      district: 'South District',
      driverNote: 'Guadalupe Hall area - community center'
    },

    // Cebu City - Ermita (Downtown Historic)
    {
      standardized: 'Ermita, Cebu City, 6000',
      landmark: 'Near Ermita Church',
      district: 'South District',
      driverNote: 'Ermita - downtown historic area, old city center'
    },
    {
      standardized: 'Jones Avenue, Ermita, Cebu City, 6000',
      landmark: 'Near Ermita Old Downtown',
      district: 'South District',
      driverNote: 'Jones Avenue Ermita - narrow streets, may be congested'
    },
    {
      standardized: 'Mahiga Street, Ermita, Cebu City, 6000',
      landmark: 'Near Downtown Market',
      district: 'South District',
      driverNote: 'Mahiga Street Ermita - crowded downtown area'
    },

    // Cebu City - Santo Niño (Historic Center)
    {
      standardized: 'Santo Niño, Cebu City, 6000',
      landmark: 'Near Santo Niño Church',
      district: 'South District',
      driverNote: 'Santo Niño - historic district, major religious landmark'
    },
    {
      standardized: 'Sanciangko Street, Santo Niño, Cebu City, 6000',
      landmark: 'Near Santo Niño Basilica',
      district: 'South District',
      driverNote: 'Sanciangko Street - historic street, religious site'
    },
    {
      standardized: 'Osmeña Boulevard, Santo Niño, Cebu City, 6000',
      landmark: 'Near Osmeña Circle',
      district: 'South District',
      driverNote: 'Osmeña Boulevard - main downtown road, heavy pedestrian traffic'
    },

    // Cebu City - San Nicolas
    {
      standardized: 'San Nicolas, Cebu City, 6000',
      landmark: 'Near San Nicolas Market',
      district: 'South District',
      driverNote: 'San Nicolas - mixed residential and commercial downtown area'
    },
    {
      standardized: 'San Nicolas Barangay Hall, San Nicolas, Cebu City, 6000',
      landmark: 'Near San Nicolas Center',
      district: 'South District',
      driverNote: 'San Nicolas community area'
    },

    // Cebu City - Basak San Nicolas (Mambaling Side)
    {
      standardized: 'Basak San Nicolas, Cebu City, 6000',
      landmark: 'Near Mambaling',
      district: 'South District',
      driverNote: 'IMPORTANT: Basak San Nicolas (near Mambaling) - NOT Basak Pardo'
    },

    // Cebu City - Basak Pardo (Bulacao Side)
    {
      standardized: 'Basak Pardo, Cebu City, 6000',
      landmark: 'Near Bulacao border',
      district: 'South District',
      driverNote: 'IMPORTANT: Basak Pardo (near Bulacao) - NOT Basak San Nicolas'
    },

    // Cebu City - Pardo
    {
      standardized: 'Pardo, Cebu City, 6000',
      landmark: 'Near N. Bacalso Avenue',
      district: 'South District',
      driverNote: 'Pardo - residential area, busy main road access'
    },
    {
      standardized: 'Pardo Barangay Hall, Pardo, Cebu City, 6000',
      landmark: 'Near Pardo Market',
      district: 'South District',
      driverNote: 'Pardo community area'
    },

    // Cebu City - Calamba (South Bus Terminal)
    {
      standardized: 'Calamba, Cebu City, 6000',
      landmark: 'Near South Bus Terminal',
      district: 'South District',
      driverNote: 'Calamba - busy terminal area, watch for buses and traffic'
    },

    // Cebu City - Carreta (South Bus Terminal)
    {
      standardized: 'Carreta, Cebu City, 6000',
      landmark: 'Near South Bus Terminal',
      district: 'South District',
      driverNote: 'Carreta - South Bus Terminal area, very congested during rush hours'
    },

    // Cebu City - Mambaling
    {
      standardized: 'Mambaling, Cebu City, 6000',
      landmark: 'Near Mambaling Market',
      district: 'South District',
      driverNote: 'Mambaling - residential area south of Cebu City'
    },
    {
      standardized: 'Mambaling Barangay Hall, Mambaling, Cebu City, 6000',
      landmark: 'Near Mambaling Center',
      district: 'South District',
      driverNote: 'Mambaling community center'
    },

    // Cebu City - Bulacao (South Cebu City Border)
    {
      standardized: 'Bulacao, Cebu City, 6000',
      landmark: 'Near Basak Pardo border',
      district: 'South District',
      driverNote: 'IMPORTANT: Cebu City Bulacao - check if not Talisay City Bulacao'
    },

    // Cebu City - Duljo-Paciano
    {
      standardized: 'Duljo-Paciano, Cebu City, 6000',
      landmark: 'Near Duljo Market',
      district: 'South District',
      driverNote: 'Duljo-Paciano - residential area, south of downtown'
    },

    // Cebu City - Carreta Extension
    {
      standardized: 'Carreta Extension, Cebu City, 6000',
      landmark: 'Near Carreta Market',
      district: 'South District',
      driverNote: 'Carreta Extension - busy commercial area'
    },

    // Cebu City - Sto. Cristo (Downtown)
    {
      standardized: 'Sto. Cristo, Cebu City, 6000',
      landmark: 'Near Downtown Churches',
      district: 'South District',
      driverNote: 'Sto. Cristo - downtown residential area'
    },

    // Cebu City - Pagsanggan
    {
      standardized: 'Pagsanggan, Cebu City, 6000',
      landmark: 'Near Pagsanggan Market',
      district: 'South District',
      driverNote: 'Pagsanggan - residential area, south of downtown'
    },

    // Cebu City - Lorega (North Area)
    {
      standardized: 'Lorega, Cebu City, 6000',
      landmark: 'Near Lorega Market',
      district: 'North District',
      driverNote: 'Lorega - residential area, north of downtown'
    },

    // Cebu City - Pit-os (North Area)
    {
      standardized: 'Pit-os, Cebu City, 6000',
      landmark: 'Near Pit-os Market',
      district: 'North District',
      driverNote: 'Pit-os - residential area, north sector'
    },

    // Cebu City - Tejero (North Area)
    {
      standardized: 'Tejero, Cebu City, 6000',
      landmark: 'Near Tejero Market',
      district: 'North District',
      driverNote: 'Tejero - residential area, north of downtown'
    },

    // Cebu City - Tisa (North Coastal)
    {
      standardized: 'Tisa, Cebu City, 6000',
      landmark: 'Near Tisa Coastal Area',
      district: 'North District',
      driverNote: 'Tisa - coastal residential area, north sector'
    },

    // Cebu City - Labangon (Talamban Area)
    {
      standardized: 'Labangon, Cebu City, 6000',
      landmark: 'Near Labangon Market',
      district: 'North District',
      driverNote: 'Labangon - upland residential area, near Talamban'
    },

    // Cebu City - Kalubihan (North Upland)
    {
      standardized: 'Kalubihan, Cebu City, 6000',
      landmark: 'Near Kalubihan Heights',
      district: 'North District',
      driverNote: 'Kalubihan - elevated residential area, north sector'
    },

    // Cebu City - Sinalhan (North Area)
    {
      standardized: 'Sinalhan, Cebu City, 6000',
      landmark: 'Near Sinalhan Area',
      district: 'North District',
      driverNote: 'Sinalhan - residential area, north of downtown'
    },

    // Cebu City - Bacayan (North Area)
    {
      standardized: 'Bacayan, Cebu City, 6000',
      landmark: 'Near Bacayan Market',
      district: 'North District',
      driverNote: 'Bacayan - residential area, north sector'
    },

    // Cebu City - Caop (North Area)
    {
      standardized: 'Caop, Cebu City, 6000',
      landmark: 'Near Caop Area',
      district: 'North District',
      driverNote: 'Caop - residential area, north of downtown'
    },

    // Cebu City - Barrio Luz (South)
    {
      standardized: 'Barrio Luz, Cebu City, 6000',
      landmark: 'Near Barrio Luz Market',
      district: 'South District',
      driverNote: 'Barrio Luz - residential area, south sector'
    },

    // Cebu City - Kamagayan (North)
    {
      standardized: 'Kamagayan, Cebu City, 6000',
      landmark: 'Near Kamagayan Area',
      district: 'North District',
      driverNote: 'Kamagayan - residential area, north sector'
    },

    // Cebu City - Mango Avenue Area
    {
      standardized: 'Mango Avenue, Lahug, Cebu City, 6000',
      landmark: 'Near IT Park',
      district: 'North District',
      driverNote: 'Mango Avenue - commercial and business district'
    },

    // Cebu City - Banawa
    {
      standardized: 'Banawa, Cebu City, 6000',
      landmark: 'Near Banawa Market',
      district: 'North District',
      driverNote: 'Banawa - residential area, north sector'
    },
  ];

  const filtered = addresses.filter(address =>
    address.standardized.toLowerCase().includes(query.toLowerCase()) ||
    address.landmark.toLowerCase().includes(query.toLowerCase()) ||
    address.driverNote.toLowerCase().includes(query.toLowerCase())
  );

  res.json(filtered);
});

module.exports = router;
