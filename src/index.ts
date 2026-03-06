import express from 'express';
import cors from 'cors';
import path from 'path';

import categoriesRouter from './routers/categories';
import locationsRouter from './routers/locations';
import itemsRouter from './routers/items';

const app = express();
const port = 8005;

app.use(cors());
app.use(express.json());
app.use('/public', express.static(path.join(__dirname, '..', 'public')));

app.use('/categories', categoriesRouter);
app.use('/locations', locationsRouter);
app.use('/items', itemsRouter);

app.listen(port, () => {
  console.log(`Server started on port ${port}`);
});