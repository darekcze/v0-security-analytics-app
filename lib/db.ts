import sql from "mssql"

const config: sql.config = {
  server: process.env.SQL_SERVER || "",
  database: process.env.SQL_DATABASE || "",
  user: process.env.SQL_USER || "",
  password: process.env.SQL_PASSWORD || "",
  options: {
    encrypt: true,
    trustServerCertificate: false,
  },
}

let pool: sql.ConnectionPool | null = null

export async function getConnection() {
  if (!pool) {
    pool = await sql.connect(config)
  }
  return pool
}

export async function executeQuery<T = any>(query: string, params?: Record<string, any>): Promise<T[]> {
  try {
    const connection = await getConnection()
    const request = connection.request()

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        request.input(key, value)
      })
    }

    const result = await request.query(query)
    return result.recordset as T[]
  } catch (error) {
    console.error("[v0] Database query error:", error)
    throw error
  }
}
