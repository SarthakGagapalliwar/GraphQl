import "dotenv/config";
import "express-async-errors";

import cors from "cors";
import express from "express";
import http from "http";

import { expressMiddleware } from "@apollo/server/express4";

import { ApolloServerPluginDrainHttpServer } from "@apollo/server/plugin/drainHttpServer";
import { ApolloServer } from "@apollo/server";
import { resolvers, typeDefs } from "./lib/graphql/schema";
import { GraphContext } from "./types";
import { connectDb } from "./lib/db";

//Constants
const port = Number(process.env.PORT) || 3001;
const env = process.env.NODE_ENV;
const graphqlPath = "/graphql";
const app = express();
const httpServer = http.createServer(app);


//middleware Initailzation
function initializeMiddleware(appRef: typeof app) {
  appRef.use(cors())
  appRef.use(express.urlencoded({ limit: '2mb', extended: true }))
  appRef.use(express.json({ limit: '2mb' }))
//   appRef.use(asyncErrorMiddleware)
}



//Apollo Server Initilazation
const apploServer = new ApolloServer({
    typeDefs:typeDefs,
    resolvers:resolvers,
    plugins:[ApolloServerPluginDrainHttpServer({httpServer})],
    introspection:env !== 'production'
})



//server starrtup Function
async function startServer() {

try{
  await connectDb()
  await apploServer.start()
  initializeMiddleware(app)
  app.get('/',(_,res)=>res.send('Server is running'))

  app.use(
    graphqlPath,
    expressMiddleware(apploServer,{
        context:async({req})=>
        ({
            req,
        }as GraphContext),
    })
  )

  await new Promise<void>((resolve) =>
    httpServer.listen({ port }, resolve)
  ).then(() => console.log(`Server ready at port 3001`));
}catch(error){
    console.error('error ',error)
}
  
}
startServer();
