import express from 'express';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();

app.use(express.static(__dirname));

app.get('/', (req, res) => {
    res.sendFile(join(__dirname, 'test-register.html'));
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Test server running at http://localhost:${PORT}`);
});
