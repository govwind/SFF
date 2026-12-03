<p align="center"> 
  <a href="https://www.gnu.org/licenses/gpl-3.0.en.html"><img src="https://img.shields.io/badge/License-GPL_v3-blue.svg?color=3F51B5&style=for-the-badge&label=License&logoColor=000000&labelColor=ececec" alt="License: GPLv3"></a>
  <p align="center">
  <img src="https://img.shields.io/badge/Throughput-23.5k_req%2Fs-3F51B5?style=for-the-badge&labelColor=ececec&logoColor=000000" alt="Throughput: 23.5k req/s">
  <img src="https://img.shields.io/badge/p99_Latency-8.6_ms-3F51B5?style=for-the-badge&labelColor=ececec&logoColor=000000" alt="p99 Latency: 8.6 ms">
</p>
  
  <br/>
</p>

<p align="center">
  <picture>
    <img width="300"  alt="logo" src="https://github.com/user-attachments/assets/2f1c95bc-2a58-4612-894c-96eb8d89f5b6" />


  </picture>
</p>
<h3 align="center">Simple, self-hostable, low latency feature flagging system</h3>
<br/>
<a href="https://youtu.be/0bmvsADq3j8">
<img width="1800" alt="Demo Video" src="https://github.com/user-attachments/assets/befa7174-563a-4d7a-8d18-2ab150834f8b" />

</a>

# SFF - SIMPLE FEATURE FLAGGING
A feature flagging system made from the ground up to be performant, easy to modify and extend via custom logic and self-hostable to avoid vendor lock-in.
A single instance serves **23,500 requests per second** with a **p99 latency of 8.6 ms**, so even your slowest 1% of flag checks stay well under 10 ms.

## Key Capabilities

- **Self-hostable**: Easily deploy via docker compose
- **Performant**: Golang and redis based architecture for high performance and low latency
- **Modular and extendable**: Easily understandable file structure and minimal code allows you to extend the project according to specific needs
- **Easy to use**: Simple admin panel allows everyone to operate it easily



## Architecture and stack
<img width="800" alt="sff_architecture" src="https://github.com/user-attachments/assets/bc5b0d99-30d1-46ba-b21d-dfedc842fe33" />


| Layer | Technology |
|-------|------------|
| Admin panel | [Next.js](https://nextjs.org/) |
| API server | Go with [chi](https://github.com/go-chi/chi) router |
| Persistent storage | SQLite |
| Cache | Redis |

## How to deploy

1. Clone the repo
2. In `docker-compose.yml`, change the ADMIN_TOKEN to a secret token of your choice. Either set it through an environment variable or hardcode it (for testing only)
3. Store the token securely, you will need it to log in to the admin panel
4. Start the app via command `docker compose up`
5. Use a reverse proxy (like nginx or caddy) to expose only port `3001` to the internet
6. Use a vpn (like tailscale) to make port `3000` (the frontend) reachable only from your private network.
7. Visit the frontend's private vpn IP on your browser, enter the secret token to log in, and start using the app.

## How to use

On the flags screen, use the `Copy URL` button to copy a flag's URL and use it in your program.

## Best practices for deployment

1. Forward only port `3001` to the internet
2. Add rate limiting and blocking policies in your reverse proxy
3. Sqlite database is stored in the `data` folder, make sure to have a backup policy in place


## Built Without AI

All code in this project was written by hand without the use of any LLM, the only code that comes from elsewhere is the frontend UI components, primarily taken from [shadcn/ui](https://github.com/shadcn-ui/ui). Everything else is original work.
