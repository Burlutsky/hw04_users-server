1. Продолжите работу над сервером users.

1.1. В модели добавьте функции:
- для изменения данных user
Function updateUser(newName:String) => Boolean
- для удаления пользователя 
Function removeUser  (userId:number) => User|null (в случае успеха возвращает удаленного юзера)
- для получения данных пользователя по id
Function getUser(userId: number) => User|null

1.2. В сервере добавьте соответствующие эндпоинты на каждую из функций
