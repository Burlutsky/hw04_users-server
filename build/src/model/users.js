const users = [
    { id: 7, username: "Bond" }
];
export const addUser = (user) => {
    if (users.findIndex(item => item.id === user.id) !== -1)
        return false;
    users.push(user);
    return true;
};
export const getAllUsers = () => [...users];
export const getUser = (userId) => {
    const user = users.find((u) => u.id === userId);
    return user ? Object.assign({}, user) : null;
};
export const updateUser = (userId, newName) => {
    const userIndex = users.findIndex(item => item.id === userId);
    if (userIndex === -1)
        return false;
    users[userIndex].username = newName;
    return true;
};
export const removeUser = (userId) => {
    const userIndex = users.findIndex(item => item.id === userId);
    if (userIndex === -1)
        return null;
    const [removed] = users.splice(userIndex, 1);
    return removed !== null && removed !== void 0 ? removed : null;
};
