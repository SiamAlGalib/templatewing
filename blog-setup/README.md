# TemplateWing blog

- posts/ : your articles, one file each. This is all you normally edit.
- build_blog.py : turns the articles into web pages.

## Add a post on GitHub
1. Open blog-setup/posts and open any post. Copy all its text.
2. Go back, choose Add file > Create new file, and name it like my-new-post.html
3. Paste, change title, description, date (YYYY-MM-DD) and text. Commit.

The site rebuilds itself. The finished pages appear in /blog.

## Pictures
Add a line above --- such as `image: /templates/thumbs/wedding.webp` (up to 3, separated by commas). Without it the picture box stays empty.
