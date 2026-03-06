import express from 'express';
import { readDbFile, writeDbFile, getNextId } from '../fileDb';
import multerMiddleware from '../multer';
import { Category, Item, Location } from '../types';

const itemsRouter = express.Router();

itemsRouter.get('/', async (_req, res) => {
  try {
    const items = await readDbFile<Item[]>('items.json');

    const shortItems = items.map((item) => ({
      id: item.id,
      name: item.name,
    }));

    res.send(shortItems);
  } catch (e) {
    res.status(500).send({ error: 'Could not read items' });
  }
});

itemsRouter.get('/:id', async (req, res) => {
  try {
    const items = await readDbFile<Item[]>('items.json');
    const item = items.find((oneItem) => oneItem.id === req.params.id);

    if (!item) {
      return res.status(404).send({ error: 'Item not found' });
    }

    res.send(item);
  } catch (e) {
    res.status(500).send({ error: 'Could not read item' });
  }
});

itemsRouter.post('/', multerMiddleware.single('image'), async (req, res) => {
  try {
    const { categoryId, locationId, name, description, registeredAt } = req.body as {
      categoryId?: string;
      locationId?: string;
      name?: string;
      description?: string;
      registeredAt?: string;
    };

    if (!categoryId || !locationId || !name) {
      return res.status(400).send({
        error: 'categoryId, locationId and name are required',
      });
    }

    const categories = await readDbFile<Category[]>('categories.json');
    const locations = await readDbFile<Location[]>('locations.json');
    const items = await readDbFile<Item[]>('items.json');

    const existingCategory = categories.find((item) => item.id === categoryId);
    const existingLocation = locations.find((item) => item.id === locationId);

    if (!existingCategory) {
      return res.status(400).send({ error: 'Category does not exist' });
    }

    if (!existingLocation) {
      return res.status(400).send({ error: 'Location does not exist' });
    }

    const newItem: Item = {
      id: getNextId(items),
      categoryId,
      locationId,
      name,
      description: description || '',
      image: req.file ? `/public/uploads/${req.file.filename}` : null,
      registeredAt: registeredAt || '',
    };

    items.push(newItem);
    await writeDbFile('items.json', items);

    res.status(201).send(newItem);
  } catch (e) {
    res.status(500).send({ error: 'Could not create item' });
  }
});

itemsRouter.put('/:id', multerMiddleware.single('image'), async (req, res) => {
  try {
    const { categoryId, locationId, name, description, registeredAt } = req.body as {
      categoryId?: string;
      locationId?: string;
      name?: string;
      description?: string;
      registeredAt?: string;
    };

    if (!categoryId || !locationId || !name) {
      return res.status(400).send({
        error: 'categoryId, locationId and name are required',
      });
    }

    const categories = await readDbFile<Category[]>('categories.json');
    const locations = await readDbFile<Location[]>('locations.json');
    const items = await readDbFile<Item[]>('items.json');

    const itemIndex = items.findIndex((item) => item.id === req.params.id);

    if (itemIndex === -1) {
      return res.status(404).send({ error: 'Item not found' });
    }

    const existingCategory = categories.find((item) => item.id === categoryId);
    const existingLocation = locations.find((item) => item.id === locationId);

    if (!existingCategory) {
      return res.status(400).send({ error: 'Category does not exist' });
    }

    if (!existingLocation) {
      return res.status(400).send({ error: 'Location does not exist' });
    }

    const oldItem = items[itemIndex];

    const updatedItem: Item = {
      id: String(req.params.id),
      categoryId,
      locationId,
      name,
      description: description || '',
      image: req.file ? `/public/uploads/${req.file.filename}` : oldItem.image,
      registeredAt: registeredAt || '',
    };

    items[itemIndex] = updatedItem;
    await writeDbFile('items.json', items);

    res.send(updatedItem);
  } catch (e) {
    res.status(500).send({ error: 'Could not update item' });
  }
});

itemsRouter.delete('/:id', async (req, res) => {
  try {
    const items = await readDbFile<Item[]>('items.json');
    const existingItem = items.find((item) => item.id === req.params.id);

    if (!existingItem) {
      return res.status(404).send({ error: 'Item not found' });
    }

    const filteredItems = items.filter((item) => item.id !== req.params.id);
    await writeDbFile('items.json', filteredItems);

    res.send({ message: 'Item deleted successfully' });
  } catch (e) {
    res.status(500).send({ error: 'Could not delete item' });
  }
});

export default itemsRouter;