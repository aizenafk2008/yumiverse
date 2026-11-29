const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");

const ignoredFolders = [
    "scripts",
    "node_modules",
    ".git"
];

const recipes = [];

function scanFolder(folder) {

    const items = fs.readdirSync(folder, {
        withFileTypes: true
    });

    for (const item of items) {

        if (!item.isDirectory() || ignoredFolders.includes(item.name)) {
            continue;
        }

        const folderPath = path.join(folder, item.name);

        const htmlFiles = fs.readdirSync(folderPath)
            .filter(file => file.toLowerCase().endsWith(".html"));

        for (const htmlFile of htmlFiles) {

            const filePath = path.join(folderPath, htmlFile);

            const html = fs.readFileSync(filePath, "utf8");

            const getMeta = name => {

                const match = html.match(
                    new RegExp(
                        `<meta\\s+name=["']${name}["']\\s+content=["']([^"']*)["']`,
                        "i"
                    )
                );

                return match ? match[1] : "";

            };

            const title = getMeta("recipe-title");
            const category = getMeta("recipe-category");

            if (!title || !category) continue;

            recipes.push({

                title,

                category,

                image: getMeta("recipe-image"),

                time: getMeta("recipe-time"),

                location: getMeta("recipe-location"),

                description: getMeta("recipe-description"),

                url: encodeURI(
                    path.relative(ROOT, filePath)
                        .split(path.sep)
                        .join("/")
                )

            });

        }

    }

}

scanFolder(ROOT);

fs.writeFileSync(
    path.join(ROOT, "recipes.json"),
    JSON.stringify(recipes, null, 2)
);

console.log(
    `Successfully discovered ${recipes.length} recipes!`
);
