import express from 'express'
import cors from 'cors'
import health from './routes/health'
import products from './routes/products'
import price from './routes/price'
import computeLine from './routes/computeLine'
import orders from './routes/orders'
import terms from './routes/paymentTerms'
import drivers from './routes/drivers'
import vehicles from './routes/vehicles'
import customers from './routes/customers'

const app = express()
app.use(cors({ origin: 'http://localhost:5173', credentials: true }))
app.use(express.json())

app.use('/api', health)
app.use('/api', products)
app.use('/api', price)
app.use('/api', computeLine)
app.use('/api', orders)
app.use('/api/payment-terms', terms)
app.use('/api/drivers', drivers)
app.use('/api/vehicles', vehicles)
app.use('/api/customers', customers)

const port = Number(process.env.PORT || 8080)
app.listen(port, () => console.log(`API listening on http://localhost:${port}`))
