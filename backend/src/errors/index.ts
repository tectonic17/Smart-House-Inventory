export class AppError extends Error { constructor(public status:number, message:string) { super(message); } }
export const bad = (message:string):never => { throw new AppError(400,message); };
export const missing = (message='Record not found'):never => { throw new AppError(404,message); };
export const conflict = (message:string):never => { throw new AppError(409,message); };
