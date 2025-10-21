export type User = {
    id: number,
    username: string,
}

const users: User[] = [
    {id: 7, username: "Bond"}
];

export const addUser = (user: User): boolean => {
    if (users.findIndex(item => item.id === user.id) !== -1) return false;
    users.push(user);
    return true;
}

export const getAllUsers = () => [...users];

export const getUser = (userId: number): User | null => {
    const user = users.find((u) => u.id === userId);
    return user ? { ...user } : null;
};

export const updateUser = (userId: number, newName: string): boolean => {
    const userIndex = users.findIndex(item => item.id === userId);
    if (userIndex === -1) return false;
    users[userIndex].username = newName;
    return true;
}

export const removeUser = (userId: number): User|null => {
    const userIndex = users.findIndex(item => item.id === userId);
    if (userIndex === -1) return null;
    const [removed] = users.splice(userIndex, 1);
    return removed ?? null;
}