import { ObjectId } from "mongodb"
import { getCollection } from "../index"
import { Contract } from "../schema"

export async function createContract(data: Omit<Contract, "_id" | "createdAt" | "updatedAt">) {
  const contracts = await getCollection<Contract>("contracts")
  
  const newContract: Omit<Contract, "_id"> = {
    ...data,
    createdAt: new Date(),
    updatedAt: new Date(),
  }

  const result = await contracts.insertOne(newContract as any)
  return { ...newContract, _id: result.insertedId }
}

export async function getContractById(id: string) {
  const contracts = await getCollection<Contract>("contracts")
  return contracts.findOne({ _id: new ObjectId(id) })
}

export async function getContractsByUserId(userId: string) {
  const contracts = await getCollection<Contract>("contracts")
  return contracts.find({ userId: new ObjectId(userId) }).toArray()
}

export async function updateContract(id: string, data: Partial<Contract>) {
  const contracts = await getCollection<Contract>("contracts")
  
  const result = await contracts.findOneAndUpdate(
    { _id: new ObjectId(id) },
    { $set: { ...data, updatedAt: new Date() } },
    { returnDocument: "after" }
  )

  return result
}

export async function deleteContract(id: string) {
  const contracts = await getCollection<Contract>("contracts")
  return contracts.deleteOne({ _id: new ObjectId(id) })
}
