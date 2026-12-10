// server.js
const http = require('node:http');

const tasks = [
    {
        id: 1,
        title: "Купить продукты",
        text: "Молоко, хлеб, яйца, кофе и яблоки по пути домой."
    },
    {
        id: 2,
        title: "Ответить на письма",
        text: "Разобрать входящие за утро и подтвердить созвон на пятницу."
    },
    {
        id: 3,
        title: "Пофиксить верстку шапки",
        text: "Убрать лишний отступ на мобильных экранах до 480px."
    },
    {
        id: 4,
        title: "Записаться к врачу",
        text: "Выбрать свободное окно на следующей неделе после 18:00."
    },
    {
        id: 5,
        title: "Обновить зависимости",
        text: "Проверить устаревшие пакеты в проекте и прогнать тесты."
    }
];

const server = http.createServer((req, res) => {
    console.log(req.method, req.url);
    let url = new URL(req.url, 'http://localhost')

    if (req.method == "GET") {
        if (url.pathname == "/health") {
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ message: 'ok' }))
        } else if (url.pathname== "/tasks") {            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            if (url.searchParams.get("x")) {
                res.end(JSON.stringify({message: tasks.find(task => task.id == url.searchParams.get("x"))}))
            } else {
                res.end(JSON.stringify({ message: tasks }));
            }
            } else {
            res.statusCode = 404
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ message: "Unreachable endpoint" }));
        }
    } else if (req.method == "POST") {
        let body = ""
        req.on('data', (chunk) => {
            body+= chunk
            console.log('chunk:', chunk.length, 'bytes')});
        req.on('end', () => { 
            
            try {
                body = JSON.parse(body)
            } catch (error) {
                res.statusCode = 400
                res.end(JSON.stringify({ message: "Invalid data"}));
                return
            }
            let task = {id: tasks.length + 1, title: body.title, text: body.text}
            tasks.push(task)
            res.statusCode = 201
            res.end(JSON.stringify({ message: task}));
        });
    }
})

server.listen(3000, () => {
    console.log('Server on http://localhost:3000');
})
