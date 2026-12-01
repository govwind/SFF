package main

import (
	"ssf/handlers"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
)

func newRouter() *chi.Mux {

	r := chi.NewRouter()
	r.Use(middleware.Logger)
	r.Use(middleware.Recoverer)

	// open public api to get flag
	r.Get("/{projectKey}/{flagKey}", handlers.GetPublicFlag)

	// admin routes
	adminRouter := chi.NewRouter()
	adminRouter.Use(adminAuth)
	projectRouter := chi.NewRouter()
	flagRouter := chi.NewRouter()

	// routes for projects
	projectRouter.Get("/", handlers.GetProjects)
	projectRouter.Post("/", handlers.AddProject)
	projectRouter.Delete("/{projectID}", handlers.DeleteProject)

	// routes for feature flags
	flagRouter.Get("/", handlers.GetFlags)
	flagRouter.Post("/", handlers.AddFlag)
	flagRouter.Patch("/{flagID}", handlers.EditFlag)
	flagRouter.Delete("/{flagID}", handlers.DeleteFlag)

	projectRouter.Mount("/{projectID}/flags", flagRouter)
	adminRouter.Mount("/projects", projectRouter)
	r.Mount("/admin", adminRouter)

	return r
}
