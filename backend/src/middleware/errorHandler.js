export function errorHandler(error, request, response, next) {
    console.log(error)

    const statusCode = error.statusCode || 500
    const message = error.message || "Erro interno no Servidor"

    response.status(statusCode).json({
        success: false,
        statusCode,
        message
    })
}