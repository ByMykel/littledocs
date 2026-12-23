---
title: JSON pages
description: Pages made from JSON files, for projects that publish data.
---

If your project has public JSON files, `littledocs` can read them and make a page for each one. You don't write the fields or the examples, they come from the data.

## What each page has {#what}

- How many items the file has and its size
- How to download it with curl, JavaScript and Python
- A table with every field, its type, and if some items don't have it
- A real item as an example, the one with the most data

{{preview.json}}

## Setting it up {#setup}

Add `json` to the config, and a group with `pages: "json"` to the menu:

```js docs.config.js
export default {
    name: "Books",
    title: "Books API",
    url: "https://example.com/books/",
    nav: [
        { title: "Overview", pages: ["index"] },
        { title: "Files", pages: "json" },
    ],
    json: {
        dir: "data",
        url: "https://example.com/books/data",
        intro: "> Every book, in JSON.",
        exampleNote: "A real item from the file.",
        tips: ["Every book has an `id`."],
        fields: { id: "Unique id", title: "Title of the book" },
        endpoints: [
            {
                id: "books",
                file: "books.json",
                title: "Books",
                description: "All the books.",
                notes: ["Sorted by `id`."],
            },
        ],
    },
};
```

| Option | What it is |
| --- | --- |
| `dir` | Folder with the files. A relative one starts from where you run the command |
| `url` | Where people download them, without `/` at the end |
| `endpoints` | The files, in order. `notes` is optional |
| `fields` | Description of each field, the same for all the files. Without one, it uses the name of the field |
| `exampleNote` | Text over the example |
| `intro`, `tips` | Text for the [files for LLMs](#llms) |
| `facts` | Extra lines for the Markdown version of each page |
| `arrayNote`, `keyedNote` | Text over the table of fields, for lists and for objects |

## Shape of the files {#shape}

Two shapes work without doing anything:

```json A list
[{ "id": 1 }, { "id": 2 }]
```

```json An object with the items by id
{ "book-1": { "id": 1 }, "book-2": { "id": 2 } }
```

For other shapes, give the endpoint a `describe` function. It gets the data and returns what to show:

```js docs.config.js
{
    id: "stock",
    file: "stock.json",
    title: "Stock",
    description: "Books in each shop.",
    describe: (data, { collectFields, MORE }) => ({
        count: Object.keys(data.shops).length,
        unit: "shops",
        sample: { shops: { madrid: data.shops.madrid, [MORE]: "more shops" } },
        schema: [{ text: "Each shop:", fields: collectFields(Object.values(data.shops)) }],
    }),
}
```

`MORE` adds a comment to the example, to say that there is more.

## Files for LLMs {#llms}

Sites with JSON pages also get:

- `llms.txt`: a short list of all the files
- `llms-full.txt`: everything in one file
- `index.md` and `<file>.json.md`: the Markdown version of each page

They need `url`, `intro`, `tips` and `exampleNote` in the config.
