const asyncHandler = (fn) => async (req, res, next) => {
  try {
    await fn(req, res, next);
  } catch (error) {
    const content = await aiFunction(error);
    await sendErrorEmail(content);
    // console.log("Email send result:", res);
    clg("error: ", error);
    next(error);
  }
};

export default asyncHandler;
