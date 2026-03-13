
🚀 Next.js Docker Deployment on AWS EC2
------------------------------------------------------------

Deploy a Next.js web application using Docker containerization on AWS EC2.




-----------------------------------------------------------------------------------------------------------------


What is Docker?

Docker is a containerization platform used to build, package, and run applications inside containers.

---------------------------------------------------------------------------------------------------------------------


📦 What is Containerization?

Containerization is a method of packaging applications with their dependencies into lightweight containers.

Benefits:

✅ Portability
✅ Fast deployment
✅ Environment consistency

----------------------------------------------------------------------------------------------------------------------------------


Step 1 — Launch AWS EC2 Instance

Login to AWS Console

Launch instance with:

Setting	Value
AMI	Ubuntu
Instance Type	t3.small
Key Pair	Create / Select
Storage	Default

--------------------------------------------------------


🔓 Step 2 — Configure Security Group

Add inbound rule:

Type	Protocol	Port	Source
Custom TCP	TCP	3000	0.0.0.0/0

--------------------------------------------------------


🔗 Step 3 — Connect to EC2

Move to keypair directory:

cd <keypair-path>

Connect to instance:

ssh -i <keyname>.pem ubuntu@<public-ip>
--------------------------------------------------------



🔄 Step 4 — Update Packages
sudo apt update

----------------------------------------------------



🐳 Step 5 — Install Docker
sudo apt install docker.io -y

Verify installation:

docker --version

Check docker status:

sudo systemctl status docker

Start docker if inactive:

sudo systemctl start docker


------------------------------------------------------------------



📝 Step 6 — 
git clone <repository>
THEN:
Create Dockerfile
nano Dockerfile

⚠️ Dockerfile must start with capital D

Paste the following:

FROM node:20

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]

Save:

CTRL + X
Y
ENTER
-------------------------------------------------------------------------------


🚫 Step 7 — Create .dockerignore
nano .dockerignore

Paste:

node_modules
.next
npm-debug.log

Save file.

-------------------------------------------------------------------------------------




🏗 Step 8 — Build Docker Image
sudo docker build -t nextjs-app .

Expected output:

Successfully built
Successfully tagged nextjs-app:latest

---------------------------------------------------------------------------



▶️ Step 9 — Run Docker Container
sudo docker run -d -p 3000:3000 nextjs-app

Explanation:

Flag	Meaning
-d	Run container in background
-p	Port mapping

-----------------------------------------------------------------------------------------



🔎 Step 10 — Check Running Containers
sudo docker ps

Output example:

CONTAINER ID   IMAGE        PORTS
abc123         nextjs-app   0.0.0.0:3000->3000/tcp

--------------------------------------------------------------------------------------




🌐 Step 11 — Access Application

Open browser:

http://<EC2-PUBLIC-IP>:3000

Example:

http://13.201.41.218:3000
