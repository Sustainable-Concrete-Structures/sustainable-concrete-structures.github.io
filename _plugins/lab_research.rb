module Jekyll
  class LabResearchPages < Generator
    safe true
    def generate(site)
      catalog = site.data.fetch("lab_research")
      catalog.fetch("projects").each do |project|
        route(site, "projects/#{project.fetch('slug')}", "index.html", project, project.fetch("name"), "lab_project.html", "page")
      end
      catalog.fetch("papers").each do |paper|
        directory = "papers/#{paper.fetch('slug')}"
        route(site, directory, "index.html", paper, paper.fetch("title"), "lab_paper.html", "page")
        route(site, directory, "applet.html", paper, paper.fetch("applet"), "lab_download.html", nil)
        route(site, directory, "code-and-papers.html", paper, "#{paper.fetch('applet')} · Code & Papers", "lab_applet_resources.html", nil)
      end
    end

    private
    def route(site, directory, filename, record, title, template, layout)
      page = PageWithoutAFile.new(site, site.source, directory, filename)
      # Keep stable directory URLs regardless of the global blog permalink setting.
      permalink = filename == "index.html" ? "/#{directory}/" : "/#{directory}/#{File.basename(filename, '.html')}/"
      page.data.merge!("title" => title, "layout" => layout, "record" => record, "permalink" => permalink, "sitemap" => filename == "index.html")
      page.content = "{% include #{template} %}"
      site.pages << page
    end
  end
end
