const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(__dirname));

// Load thoughts
const loadThoughts = () => {
    try {
        if (!fs.existsSync(DATA_FILE)) {
            // Seed data if file doesn't exist
            const seedData = [
                {
                    id: Date.now() - 1000000000,
                    authorName: '星辰旅客',
                    email: 'traveler@stars.com',
                    content: '总觉得时间过得太快，但回头看看，原来自己已经走出了那么远。希望明年的我，依然能保持对世界的好奇心，不要被琐碎的生活磨平了棱角。',
                    visibility: 'public',
                    allowComments: true,
                    comments: [],
                    date: new Date(Date.now() - 10000000000).toISOString()
                },
                {
                    id: Date.now() - 500000000,
                    authorName: '匿名者',
                    email: 'anon@shadows.net',
                    content: '今天很累，工作上的事情让人喘不过气。不知道自己还能坚持多久。但愿一年后的我如果看到这段话，能够笑着说：“那些都过去了，我现在过得很好。”',
                    visibility: 'private',
                    allowComments: false,
                    comments: [],
                    date: new Date(Date.now() - 5000000000).toISOString()
                }
            ];
            fs.writeFileSync(DATA_FILE, JSON.stringify(seedData, null, 2));
            return seedData;
        }
        const data = fs.readFileSync(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Error loading data:', error);
        return [];
    }
};

// Save thoughts
const saveThoughts = (thoughts) => {
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(thoughts, null, 2));
    } catch (error) {
        console.error('Error saving data:', error);
    }
};

// GET all thoughts
app.get('/api/thoughts', (req, res) => {
    const thoughts = loadThoughts();
    res.json(thoughts);
});

// POST a new thought
app.post('/api/thoughts', (req, res) => {
    const thoughts = loadThoughts();
    const newThought = req.body;
    
    // Validate required fields
    if (!newThought.authorName || !newThought.email || !newThought.content) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    thoughts.push(newThought);
    saveThoughts(thoughts);
    
    res.status(201).json(newThought);
});

// POST a comment to a thought
app.post('/api/thoughts/:id/comments', (req, res) => {
    const thoughts = loadThoughts();
    const thoughtId = parseInt(req.params.id);
    const comment = req.body;

    // Validate required fields
    if (!comment.authorName || !comment.email || !comment.content) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    const thoughtIndex = thoughts.findIndex(t => t.id === thoughtId);
    
    if (thoughtIndex !== -1) {
        if (!thoughts[thoughtIndex].comments) {
            thoughts[thoughtIndex].comments = [];
        }
        thoughts[thoughtIndex].comments.push(comment);
        saveThoughts(thoughts);
        res.status(201).json(thoughts[thoughtIndex]);
    } else {
        res.status(404).json({ error: 'Thought not found' });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
