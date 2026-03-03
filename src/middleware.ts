import { UserCommandHandler } from "./commands";
import { readConfig } from "./config";
import { getUser } from "./lib/db/queries/user";

export function middlewareLoggedIn(handler: UserCommandHandler) {
  return async function (cmdName: string, ...args: string[]) {
    const { currentUserName: loggedUser } = readConfig();

    const user = await getUser(loggedUser);
    if (!user) {
      throw new Error(`User ${loggedUser} not found`);
    }

    await handler(cmdName, user, ...args);
  };
}
