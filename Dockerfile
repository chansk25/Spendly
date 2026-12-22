FROM nginx:alpine
COPY index.html style.css expenses.js icons.js app.js mark.svg wallet.svg /usr/share/nginx/html/
EXPOSE 80
