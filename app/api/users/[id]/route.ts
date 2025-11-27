import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { getCollection } from "@/lib/db"
import { User } from "@/lib/db/schema"
import { ObjectId } from "mongodb"
import bcrypt from "bcryptjs"

// GET - Obtener un usuario específico
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const session = await auth()
    if (!session?.user?.email) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const users = await getCollection<User>("users")
    const currentUser = await users.findOne({ email: session.user.email })

    if (currentUser?.role !== "admin") {
      return NextResponse.json(
        { error: "No tienes permisos" },
        { status: 403 }
      )
    }

    const user = await users.findOne({ _id: new ObjectId(id) })

    if (!user) {
      return NextResponse.json(
        { error: "Usuario no encontrado" },
        { status: 404 }
      )
    }

    // No enviar password
    const { password, ...sanitizedUser } = user

    return NextResponse.json({
      success: true,
      user: sanitizedUser,
    })
  } catch (error: any) {
    console.error("Error fetching user:", error)
    return NextResponse.json(
      { error: "Error al obtener usuario", details: error.message },
      { status: 500 }
    )
  }
}

// PATCH - Actualizar usuario
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const session = await auth()
    if (!session?.user?.email) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const users = await getCollection<User>("users")
    const currentUser = await users.findOne({ email: session.user.email })

    if (currentUser?.role !== "admin") {
      return NextResponse.json(
        { error: "No tienes permisos" },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { name, email, password, role, image } = body

    const updateData: any = {
      updatedAt: new Date(),
    }

    if (name) updateData.name = name
    if (email) {
      // Verificar que el email no esté en uso por otro usuario
      const existingUser = await users.findOne({
        email,
        _id: { $ne: new ObjectId(id) },
      })
      if (existingUser) {
        return NextResponse.json(
          { error: "El email ya está en uso" },
          { status: 400 }
        )
      }
      updateData.email = email
    }
    if (password) {
      updateData.password = await bcrypt.hash(password, 10)
    }
    if (role) updateData.role = role
    if (image !== undefined) updateData.image = image

    const result = await users.updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    )

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { error: "Usuario no encontrado" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message: "Usuario actualizado exitosamente",
    })
  } catch (error: any) {
    console.error("Error updating user:", error)
    return NextResponse.json(
      { error: "Error al actualizar usuario", details: error.message },
      { status: 500 }
    )
  }
}

// DELETE - Eliminar usuario
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const session = await auth()
    if (!session?.user?.email) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }

    const users = await getCollection<User>("users")
    const currentUser = await users.findOne({ email: session.user.email })

    if (currentUser?.role !== "admin") {
      return NextResponse.json(
        { error: "No tienes permisos" },
        { status: 403 }
      )
    }

    // No permitir eliminar el propio usuario
    if (currentUser._id.toString() === id) {
      return NextResponse.json(
        { error: "No puedes eliminar tu propio usuario" },
        { status: 400 }
      )
    }

    const result = await users.deleteOne({ _id: new ObjectId(id) })

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { error: "Usuario no encontrado" },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      message: "Usuario eliminado exitosamente",
    })
  } catch (error: any) {
    console.error("Error deleting user:", error)
    return NextResponse.json(
      { error: "Error al eliminar usuario", details: error.message },
      { status: 500 }
    )
  }
}
