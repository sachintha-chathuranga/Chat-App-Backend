
const clearCookie = (req, res, next) => {
    res.clearCookie('jwt', cookieOptions);
    next();
};
module.exports = clearCookie;
