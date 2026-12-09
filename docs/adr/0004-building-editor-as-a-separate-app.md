# The building editor is a separate app on its own port, sharing the game code

The editor (`tools/building-editor`, port 5191) is its own Vite app, not a mode of the game: it imports the game's `src/shared` and `src/game` directly, so it draws and checks buildings with the very code that plays them, and its small Vite plugin reads and writes the building files on disk. It only works in development, on the author's machine.

We rejected an in-game editor: it would ship editing code and file access to every player, and the game would need a server to save. The cost is that the editor has no deployment and cannot be used from the published site.
