import { ObjectId } from "mongodb"
import { getCollection } from "../index"
import { KYC } from "../schema"

export async function createKYC(data: Omit<KYC, "_id" | "createdAt" | "updatedAt">) {
  const kycs = await getCollection<KYC>("kyc")
  
  const newKYC: Omit<KYC, "_id"> = {
    ...data,
    createdAt: new Date(),
    updatedAt: new Date(),
  }

  const result = await kycs.insertOne(newKYC as any)
  return { ...newKYC, _id: result.insertedId }
}

export async function getKYCById(id: string) {
  const kycs = await getCollection<KYC>("kyc")
  return kycs.findOne({ _id: new ObjectId(id) })
}

export async function getKYCsByUserId(userId: string) {
  const kycs = await getCollection<KYC>("kyc")
  return kycs.find({ userId: new ObjectId(userId) }).toArray()
}

export async function updateKYC(id: string, data: Partial<KYC>) {
  const kycs = await getCollection<KYC>("kyc")
  
  const result = await kycs.findOneAndUpdate(
    { _id: new ObjectId(id) },
    { $set: { ...data, updatedAt: new Date() } },
    { returnDocument: "after" }
  )

  return result
}

export async function deleteKYC(id: string) {
  const kycs = await getCollection<KYC>("kyc")
  return kycs.deleteOne({ _id: new ObjectId(id) })
}
