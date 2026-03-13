1: WHAT IS DOCKER ?
ANS: DOCKER is a platform which is used to build and run an image and also push our container into registry containers like DOCKERHUB


2 : What is CONTAINERIZATION ?
ANS : It is a software development method that packs application code and dependencies and configurations in single Dockerfile and it is very Lightweight.


                 Deploy NEXTJS webapp with containerization using Docker

STEP 1:
       Open aws console account lauch instance with instance Type t3.small and AMI - Ubuntu reamaining as it is.

STEP 2:
      IN SECURITY Edit Inbound rules and add rule with TCP 3000 and 0.0.0.0/0 Then click SAVE

STEP 3:
     NOW OPEN UR SHELL LIKE Ubuntu OR GIT connect to that instance with:
        cd <keypair path>
       THEN  RUN:  ssh -i <keyname> <ubuntu>@ipv4

STEP 4:
     Now type command "sudo apt update"
     then run "sudo apt install docker.io -y"    -----------TO INSTALL DOCKER

STEP 5:
    THEN RUN : "docker --version"
               "sudo systemctl status docker"
STEP 6:
    if status is inactive only run step 6 else skip this
    THEN RUN : "sudo systemctl start docker"

STEP 7:
      nano Dockerfile        ------it creates dockerfile and open it ('D' must be capital)
paste this:
    FROM node:20
     WORKDIR /app
     COPY package*.json ./
     RUN npm install
     COPY . .
     RUN npm run build
    EXPOSE 3000
    CMD ["npm", "start"]

    
CLICK CTRL+X           --------------to save
THEN Y                  ------------to exit
STEP 8:
     nano .dockerignore          ----------it creates ignore file to ignore copy the files which is not required

Then paste:
     node_modules
      .next
     npm-debug.log
CLICK CTRL+X and Y

STEP 9:
  RUN THIS:  docker build -t nextjs-app .         -------- it is for build the image 
    You success only correctly build 

STEP 10:
   RUN THIS :  docker run -d -p 3000:3000 nextjs-app 
     

Step 11:
    Run:  sudo docker ps             --------- To check is containers 

STEP 12:
    OPEN EDGE THEN RUN IN SEARCH :
                       http://<ipv4>:3000

                       
              YOU SUCCESSFULLY DEPLOY APLICATION IN DOCKER
                       
    
    
     
 
