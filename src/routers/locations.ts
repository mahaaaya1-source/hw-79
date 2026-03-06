import express from 'express';
import { readDbFile, writeDbFile, getNextId } from '../fileDb';
import { Item, Location } from '../types';

const locationsRouter = express.Router();

locationsRouter.get('/', async (_req, res) => {
  try {
    const locations = await readDbFile<Location[]>('locations.json');

    const shortLocations = locations.map((location) => ({
      id: location.id,
      name: location.name,
    }));

    res.send(shortLocations);
  } catch (e) {
    res.status(500).send({ error: 'Could not read locations' });
  }
});

locationsRouter.get('/:id', async (req, res) => {
  try {
    const locations = await readDbFile<Location[]>('locations.json');
    const location = locations.find((item) => item.id === req.params.id);

    if (!location) {
      return res.status(404).send({ error: 'Location not found' });
    }

    res.send(location);
  } catch (e) {
    res.status(500).send({ error: 'Could not read location' });
  }
});

locationsRouter.post('/', async (req, res) => {
  try {
    const { name, description } = req.body as {
      name?: string;
      description?: string;
    };

    if (!name) {
      return res.status(400).send({ error: 'Name is required' });
    }

    const locations = await readDbFile<Location[]>('locations.json');

    const newLocation: Location = {
      id: getNextId(locations),
      name,
      description: description || '',
    };

    locations.push(newLocation);
    await writeDbFile('locations.json', locations);

    res.status(201).send(newLocation);
  } catch (e) {
    res.status(500).send({ error: 'Could not create location' });
  }
});

locationsRouter.put('/:id', async (req, res) => {
  try {
    const { name, description } = req.body as {
      name?: string;
      description?: string;
    };

    if (!name) {
      return res.status(400).send({ error: 'Name is required' });
    }

    const locations = await readDbFile<Location[]>('locations.json');
    const locationIndex = locations.findIndex((item) => item.id === req.params.id);

    if (locationIndex === -1) {
      return res.status(404).send({ error: 'Location not found' });
    }

    const updatedLocation: Location = {
      id: req.params.id,
      name,
      description: description || '',
    };

    locations[locationIndex] = updatedLocation;
    await writeDbFile('locations.json', locations);

    res.send(updatedLocation);
  } catch (e) {
    res.status(500).send({ error: 'Could not update location' });
  }
});

locationsRouter.delete('/:id', async (req, res) => {
  try {
    const locations = await readDbFile<Location[]>('locations.json');
    const items = await readDbFile<Item[]>('items.json');

    const location = locations.find((item) => item.id === req.params.id);

    if (!location) {
      return res.status(404).send({ error: 'Location not found' });
    }

    const relatedItem = items.find((item) => item.locationId === req.params.id);

    if (relatedItem) {
      return res.status(400).send({
        error: 'Cannot delete location because it is used in items',
      });
    }

    const filteredLocations = locations.filter((item) => item.id !== req.params.id);
    await writeDbFile('locations.json', filteredLocations);

    res.send({ message: 'Location deleted successfully' });
  } catch (e) {
    res.status(500).send({ error: 'Could not delete location' });
  }
});

export default locationsRouter;