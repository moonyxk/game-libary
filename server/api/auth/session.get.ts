export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)
  const user = session.user?.isAdmin === true ? session.user : undefined

  return {
    loggedIn: Boolean(user),
    isAdmin: Boolean(user),
    user: user
      ? {
          id: user.id,
          name: user.name,
        }
      : null,
  }
})
