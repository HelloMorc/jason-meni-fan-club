# Jason Meni Fan Club website

A three-page website (Home, Projects, Accomplishments). All of its words and photos are edited through **PageCMS**, so you never have to open the code.

## What's in this folder

| File or folder | What it is |
| --- | --- |
| `site/` | The website itself |
| `site/data/` | The content: projects, accomplishments, testimonials, stories, settings. PageCMS edits these files for you. |
| `site/images/uploads/` | Where photos you upload through PageCMS are saved |
| `.pages.yml` | Tells PageCMS what can be edited. On a Mac this file is hidden. Press **Cmd + Shift + .** in Finder to show it. |
| `wrangler.jsonc` | Tells Cloudflare to publish the `site` folder |

## How it fits together

1. **GitHub** stores the files.
2. **PageCMS** gives you simple forms that save your edits to GitHub.
3. **Cloudflare** sees each change and updates the live site in a minute or two.

## Editing content

1. Go to https://app.pagescms.org and sign in with GitHub.
2. Open this repository.
3. Choose **Projects**, **Accomplishments**, **Testimonials**, **Customer stories** or **Site settings** in the sidebar.
4. Make your changes and click **Save**.

Tips:
- Drag items in a list to reorder them. Put the newest accomplishment at the top: the first three show on the home page.
- A project's **Show on the home page** switch puts it in the home page's "Recent projects" section (up to three).
- A testimonial's **Show in the big rotating slider** switch puts it in the large rotating quote area. All other testimonials appear as cards.
- In any long text box, leave a blank line between paragraphs.
- Delete every entry that starts with `PLACEHOLDER` once your real content is in.
