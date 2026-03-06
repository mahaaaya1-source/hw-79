import express from 'express';
import { readDbFile, writeDbFile, getNextId } from '../fileDb';
import { Category, Item } from '../types';

const categoriesRouter = express.Router();

categoriesRouter.get('/', async (_req, res) => {
  try {
    const categories = await readDbFile<Category[]>('categories.json');

    const shortCategories = categories.map((category) => ({
      id: category.id,
      name: category.name,
    }));

    res.send(shortCategories);
  } catch (e) {
    res.status(500).send({ error: 'Could not read categories' });
  }
});

categoriesRouter.get('/:id', async (req, res) => {
  try {
    const categories = await readDbFile<Category[]>('categories.json');
    const category = categories.find((item) => item.id === req.params.id);

    if (!category) {
      return res.status(404).send({ error: 'Category not found' });
    }

    res.send(category);
  } catch (e) {
    res.status(500).send({ error: 'Could not read category' });
  }
});

categoriesRouter.post('/', async (req, res) => {
  try {
    const { name, description } = req.body as {
      name?: string;
      description?: string;
    };

    if (!name) {
      return res.status(400).send({ error: 'Name is required' });
    }

    const categories = await readDbFile<Category[]>('categories.json');

    const newCategory: Category = {
      id: getNextId(categories),
      name,
      description: description || '',
    };

    categories.push(newCategory);
    await writeDbFile('categories.json', categories);

    res.status(201).send(newCategory);
  } catch (e) {
    res.status(500).send({ error: 'Could not create category' });
  }
});

categoriesRouter.put('/:id', async (req, res) => {
  try {
    const { name, description } = req.body as {
      name?: string;
      description?: string;
    };

    if (!name) {
      return res.status(400).send({ error: 'Name is required' });
    }

    const categories = await readDbFile<Category[]>('categories.json');
    const categoryIndex = categories.findIndex((item) => item.id === req.params.id);

    if (categoryIndex === -1) {
      return res.status(404).send({ error: 'Category not found' });
    }

    const updatedCategory: Category = {
      id: req.params.id,
      name,
      description: description || '',
    };

    categories[categoryIndex] = updatedCategory;
    await writeDbFile('categories.json', categories);

    res.send(updatedCategory);
  } catch (e) {
    res.status(500).send({ error: 'Could not update category' });
  }
});

categoriesRouter.delete('/:id', async (req, res) => {
  try {
    const categories = await readDbFile<Category[]>('categories.json');
    const items = await readDbFile<Item[]>('items.json');

    const category = categories.find((item) => item.id === req.params.id);

    if (!category) {
      return res.status(404).send({ error: 'Category not found' });
    }

    const relatedItem = items.find((item) => item.categoryId === req.params.id);

    if (relatedItem) {
      return res.status(400).send({
        error: 'Cannot delete category because it is used in items',
      });
    }

    const filteredCategories = categories.filter((item) => item.id !== req.params.id);
    await writeDbFile('categories.json', filteredCategories);

    res.send({ message: 'Category deleted successfully' });
  } catch (e) {
    res.status(500).send({ error: 'Could not delete category' });
  }
});

export default categoriesRouter;