import chalk from "chalk";

export const header = (text: string): string => {
  return chalk.bold.cyan(text);
}

export const info = (text: string): string => {
    return chalk.white(text);
};

export const warning = (text: string): string => {
  return chalk.yellow(text);
}

export const success = (text: string): string => {
  return chalk.green(text);
}
