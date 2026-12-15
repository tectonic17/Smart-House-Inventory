import { db } from '../utils/db.js';
export const productInclude = { purchases: { where: { isArchived:false }, include:{usageCycle:{where:{isArchived:false}}}, orderBy:{purchaseDate:'desc' as const} } };
export const ProductRepository = {
  all: () => db.product.findMany({where:{isArchived:false},include:productInclude,orderBy:{name:'asc'}}),
  find: (id:number) => db.product.findFirst({where:{id,isArchived:false},include:productInclude}),
};
export type ProductGraph = NonNullable<Awaited<ReturnType<typeof ProductRepository.find>>>;
