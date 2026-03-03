import { readConfig, setUser } from "src/config";
import {
  createUser,
  getUser,
  getUsers,
  resetUsers,
} from "src/lib/db/queries/user";

export async function handlerLogin(cmdName: string, ...args: string[]) {
  if (args.length === 0) {
    throw Error("Missing username");
  }

  const name = args[0];
  const res = await getUser(name);
  if (!res) {
    throw Error("User does not exits");
  }

  setUser(args[0]);
  console.log(`User ${args[0]} has been set`);
}

export async function handlerRegister(cmdName: string, ...args: string[]) {
  if (args.length === 0) {
    throw Error("Missing username");
  }

  const name = args[0];
  const userExist = await getUser(name);
  if (userExist?.name === name) {
    throw Error("User already exist");
  }

  const data = await createUser(name);
  setUser(name);

  console.log(`User ${name} was created: ${JSON.stringify(data)}`);
}

export async function handlerReset(cmdName: string, ...args: string[]) {
  await resetUsers();

  console.log(`User has beed deleted`);
}

export async function handlerUsers(cmdName: string, ...args: string[]) {
  const { currentUserName: loggedUser } = readConfig();

  const users = await getUsers();
  for (let user of users) {
    console.log(
      `* ${user.name} ${user.name === loggedUser ? "(current)" : ""}`,
    );
  }
}
