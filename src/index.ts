import { CommandRegistry, registerCommand, runCommand } from "./commands";
import {
  handlerAddFeed,
  handlerAgg,
  handlerFeeds,
  handlerFollow,
  handlerFollowing,
  handlerUnfollow,
} from "./commands/feeds";
import { handlerBrowse } from "./commands/posts";
import {
  handlerLogin,
  handlerRegister,
  handlerReset,
  handlerUsers,
} from "./commands/user";
import { middlewareLoggedIn } from "./middleware";

async function main() {
  const registry: CommandRegistry = {};
  registerCommand(registry, "login", handlerLogin);
  registerCommand(registry, "register", handlerRegister);
  registerCommand(registry, "reset", handlerReset);
  registerCommand(registry, "users", handlerUsers);
  registerCommand(registry, "agg", handlerAgg);
  registerCommand(registry, "addfeed", middlewareLoggedIn(handlerAddFeed));
  registerCommand(registry, "feeds", handlerFeeds);
  registerCommand(registry, "follow", middlewareLoggedIn(handlerFollow));
  registerCommand(registry, "unfollow", middlewareLoggedIn(handlerUnfollow));
  registerCommand(registry, "following", middlewareLoggedIn(handlerFollowing));
  registerCommand(registry, "browse", middlewareLoggedIn(handlerBrowse));

  const commands = process.argv.slice(2);
  if (commands.length === 0) {
    console.log("At least one argument needed");
    process.exit(1);
  }
  const [command, ...args] = commands;

  try {
    await runCommand(registry, command, ...args);
  } catch (err: unknown) {
    if (err instanceof Error) console.log(err.message);
    process.exit(1);
  }

  process.exit(0);
}

main();
