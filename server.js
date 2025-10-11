const express = require('express');
const mysql = require('mysql2/promise');
const expressLayouts = require('express-ejs-layouts');

const app = express();
const port = 3000;

app.use(express.static('public'));

// 1. กำหนดค่า Database Connection
const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'diablo3'
};

// 2. ตั้งค่า Express และ EJS
app.set('view engine', 'ejs');
app.set('views', './views');
app.use(expressLayouts);
app.set('layout', 'layout'); 

// 3. ฟังก์ชันดึงข้อมูล (มีความเสถียร)
async function fetchData(sqlQuery, activePageName) {
    let connection;
    try {
        connection = await mysql.createConnection(dbConfig); 
        const [rows] = await connection.execute(sqlQuery);
        return rows;
    } catch (err) {
        // แสดง Error ที่แท้จริงจาก MySQL ใน Terminal
        console.error(`Database Error for ${activePageName} (Query: ${sqlQuery}):`, err); 
        // โยน Error ออกไปหน้าเว็บ
        throw new Error(`Failed to fetch ${activePageName} data. (Check Node.js Console for detail).`);
    } finally {
        if (connection) {
            await connection.end(); 
        }
    }
}

// =================================================================
// 4. Routes (เส้นทาง) สำหรับแต่ละตาราง
// =================================================================

// หน้าแรก (แสดงหน้า welcome โดยใช้ index.ejs)
app.get('/', (req, res) => {
    res.render('index', { 
        pageTitle: 'Diablo DB - Welcome', 
        activePage: 'Home' 
    });
});

// Route: /players (Player)
app.get('/players', async (req, res) => {
    try {
        const sql = `SELECT * FROM player ORDER BY player_id`; // <--- แก้ไขให้เป็น Query เต็มรูปแบบ
        const players = await fetchData(sql, 'Players');
        res.render('players', { 
            pageTitle: 'Diablo DB - Players', 
            data: players,
            activePage: 'Players'
        });
    } catch (error) {
        res.status(500).send(error.message);
    }
});

// Route: /characters (Game Character - Join กับ Class และ Player)
app.get('/characters', async (req, res) => {
    try {
        const sql = `
            SELECT 
                gc.*, c.class_name, p.username AS player_username
            FROM gamecharacter gc
            JOIN class c ON gc.class_id = c.class_id
            JOIN player p ON gc.player_id = p.player_id
            ORDER BY gc.character_id
        `;
        const characters = await fetchData(sql, 'Characters');
        res.render('characters', { 
            pageTitle: 'Diablo DB - Characters', 
            data: characters,
            activePage: 'Characters' 
        });
    } catch (error) {
        res.status(500).send(error.message);
    }
});

// Route: /items (แสดง Item ทั้งหมด)
app.get('/items', async (req, res) => {
    try {
        const sql = `SELECT * FROM item ORDER BY item_id`;
        const items = await fetchData(sql, 'Items');
        res.render('items', { 
            pageTitle: 'Diablo DB - Items', 
            data: items,
            activePage: 'Items' 
        });
    } catch (error) {
        res.status(500).send(error.message);
    }
});

// Route: /monsters (แสดง Monster ทั้งหมด)
app.get('/monsters', async (req, res) => {
    try {
        const sql = `SELECT * FROM monster ORDER BY monster_id`;
        const monsters = await fetchData(sql, 'Monsters');
        res.render('monsters', { 
            pageTitle: 'Diablo DB - Monsters', 
            data: monsters,
            activePage: 'Monsters' 
        });
    } catch (error) {
        res.status(500).send(error.message);
    }
});

// Route: /bosses (แสดง Bosses ทั้งหมด)
app.get('/bosses', async (req, res) => {
    try {
        const sql = `SELECT * FROM boss ORDER BY boss_id`;
        const bosses = await fetchData(sql, 'Bosses');
        res.render('bosses', { 
            pageTitle: 'Diablo DB - Bosses', 
            data: bosses,
            activePage: 'Bosses' 
        });
    } catch (error) {
        res.status(500).send(error.message);
    }
});

// Route: /inventory (แสดง Inventory - Join กับ Item และ Character)
app.get('/inventory', async (req, res) => {
    try {
        const sql = `
            SELECT 
                i.inventory_id, gc.name AS character_name, it.item_name, i.quantity
            FROM inventory i
            JOIN gamecharacter gc ON i.character_id = gc.character_id
            JOIN item it ON i.item_id = it.item_id
            ORDER BY i.inventory_id
        `;
        const inventory = await fetchData(sql, 'Inventory');
        res.render('inventory', { 
            pageTitle: 'Diablo DB - Inventory', 
            data: inventory,
            activePage: 'Inventory' 
        });
    } catch (error) {
        res.status(500).send(error.message);
    }
});

// Route: /skills (แสดง Skill - Join กับ Class)
app.get('/skills', async (req, res) => {
    try {
        const sql = `
            SELECT 
                s.*, c.class_name
            FROM skill s
            JOIN class c ON s.class_id = c.class_id
            ORDER BY s.skill_id
        `;
        const skills = await fetchData(sql, 'Skills');
        res.render('skills', { 
            pageTitle: 'Diablo DB - Skills', 
            data: skills,
            activePage: 'Skills' 
        });
    } catch (error) {
        res.status(500).send(error.message);
    }
});

// Route: /quests (แสดง Quests ทั้งหมด)
app.get('/quests', async (req, res) => {
    try {
        const sql = `SELECT * FROM quest ORDER BY quest_id`;
        const quests = await fetchData(sql, 'Quests');
        res.render('quests', { // <--- ไฟล์ quests.ejs ที่กำลังจะสร้าง
            pageTitle: 'Diablo DB - Quests', 
            data: quests,
            activePage: 'Quests' 
        });
    } catch (error) {
        res.status(500).send(error.message);
    }
});

// Route: /questprogress (แสดง Quest Progress - Join กับ Quest และ Character)
app.get('/questprogress', async (req, res) => {
    try {
        const sql = `
            SELECT 
                qp.quest_id, q.quest_name, gc.name AS character_name, qp.progress_state, qp.completion_flag
            FROM questprogress qp
            JOIN quest q ON qp.quest_id = q.quest_id
            JOIN gamecharacter gc ON qp.character_id = gc.character_id
            ORDER BY qp.quest_id, qp.character_id
        `;
        const progress = await fetchData(sql, 'QuestProgress');
        res.render('questprogress', { 
            pageTitle: 'Diablo DB - Quest Progress', 
            data: progress,
            activePage: 'QuestProgress' 
        });
    } catch (error) {
        res.status(500).send(error.message);
    }
});

// Route: /rewards (แสดง Reward - Join กับ Quest)
app.get('/rewards', async (req, res) => {
    try {
        const sql = `
            SELECT 
                r.reward_id, q.quest_name, r.reward_type, r.value, r.description
            FROM reward r
            JOIN quest q ON r.quest_id = q.quest_id
            ORDER BY r.reward_id
        `;
        const rewards = await fetchData(sql, 'Rewards');
        res.render('rewards', { 
            pageTitle: 'Diablo DB - Rewards', 
            data: rewards,
            activePage: 'Rewards' 
        });
    } catch (error) {
        res.status(500).send(error.message);
    }
});

// Route: /rewarditems (แสดง Item Rewards - Join กับ Reward และ Item)
app.get('/rewarditems', async (req, res) => {
    try {
        const sql = `
            SELECT 
                ri.reward_id, ri.item_id, ri.quantity, 
                i.item_name, r.reward_type
            FROM rewarditem ri
            JOIN item i ON ri.item_id = i.item_id
            JOIN reward r ON ri.reward_id = r.reward_id
            ORDER BY ri.reward_id
        `;
        const rewardItems = await fetchData(sql, 'Reward Items');
        res.render('rewarditems', { 
            pageTitle: 'Diablo DB - Reward Items', 
            data: rewardItems,
            activePage: 'Rewards'
        });
    } catch (error) {
        res.status(500).send(error.message);
    }
});

// Start Server
app.listen(port, () => {
    console.log(`Diablo DB App running at http://localhost:${port}`);
});