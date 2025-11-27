import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { getCollection } from "@/lib/db"
import { User } from "@/lib/db/schema"
import { ObjectId } from "mongodb"
import bcrypt from "bcryptjs"

// GET - Obtener todos los usuarios
export async function GET(request: Request) {
  try {
    const session = await auth()
    if (!session?.user?.email) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    // Solo admin puede ver todos los usuarios
    const users = await getCollection<User>("users")
    const currentUser = await users.findOne({ email: session.user.email })

    if (currentUser?.role !== "admin") {
      return NextResponse.json(
        { error: "No tienes permisos para ver usuarios" },
        { status: 403 }
      )
    }

    const { searchParams } = new URL(request.url)
    const search = searchParams.get("search")
    const role = searchParams.get("role")

    let query: any = {}

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ]
    }

    if (role && role !== "all") {
      query.role = role
    }

    const allUsers = await users
      .find(query)
      .sort({ createdAt: -1 })
      .toArray()

    // No enviar passwords
    const sanitizedUsers = allUsers.map(({ password, ...user }) => user)

    return NextResponse.json({
      success: true,
      users: sanitizedUsers,
    })
  } catch (error: any) {
    console.error("Error fetching users:", error)
    return NextResponse.json(
      { error: "Error al obtener usuarios", details: error.message },
      { status: 500 }
    )
  }
}

// POST - Crear nuevo usuario
export async function POST(request: Request) {
  try {
    const session = await auth()
    if (!session?.user?.email) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    // Solo admin puede crear usuarios
    const users = await getCollection<User>("users")
    const currentUser = await users.findOne({ email: session.user.email })

    if (currentUser?.role !== "admin") {
      return NextResponse.json(
        { error: "No tienes permisos para crear usuarios" },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { name, email, password, role, image } = body

    // Validaciones
    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Nombre, email y contraseña son requeridos" },
        { status: 400 }
      )
    }

    // Verificar si el email ya existe
    const existingUser = await users.findOne({ email })
    if (existingUser) {
      return NextResponse.json(
        { error: "El email ya está registrado" },
        { status: 400 }
      )
    }

    // Hash de la contraseña
    const hashedPassword = await bcrypt.hash(password, 10)

    // Crear usuario
    const newUser = {
      name,
      email,
      password: hashedPassword,
      role: role || "user",
      image: image || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await users.insertOne(newUser as any)

    return NextResponse.json({
      success: true,
      user: {
        _id: result.insertedId,
        name,
        email,
        role: role || "user",
        image: image || null,
      },
      message: "Usuario creado exitosamente",
    })
  } catch (error: any) {
    console.error("Error creating user:", error)
    return NextResponse.json(
      { error: "Error al crear usuario", details: error.message },
      { status: 500 }
    )
  }
}
