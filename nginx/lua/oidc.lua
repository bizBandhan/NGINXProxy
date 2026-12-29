local openidc = require("resty.openidc")
local cjson = require("cjson")

local _M = {}

function _M.authenticate()
    local opts = {
        redirect_uri = ngx.var.scheme .. "://" .. ngx.var.host .. "/oidc/callback",
        scope = "openid profile email",
        token_signing_alg_values_expected = { "RS256" },
        discovery = ngx.var.oidc_discovery_url,
        client_id = ngx.var.oidc_client_id,
        client_secret = ngx.var.oidc_client_secret,
        session = {
            secret = ngx.var.oidc_session_secret,
        },
        logout_path = "/oidc/logout",
        redirect_after_logout_uri = ngx.var.oidc_discovery_url:gsub("/.well-known.*", ""),
    }

    local res, err = openidc.authenticate(opts)
    
    if err then
        ngx.status = 500
        ngx.say("Authentication error: ", err)
        ngx.exit(500)
    end

    if res.user then
        -- Inject user information as headers
        ngx.req.set_header("X-OIDC-User-Email", res.user.email or "")
        ngx.req.set_header("X-OIDC-User-Name", res.user.name or "")
        ngx.req.set_header("X-OIDC-User-Subject", res.user.sub or "")
        
        -- Store access token if needed
        if res.access_token then
            ngx.req.set_header("X-OIDC-Access-Token", res.access_token)
        end
        
        -- Store ID token if needed
        if res.id_token then
            ngx.req.set_header("X-OIDC-ID-Token", cjson.encode(res.id_token))
        end
    end
end

function _M.callback()
    local opts = {
        redirect_uri = ngx.var.scheme .. "://" .. ngx.var.host .. "/oidc/callback",
        scope = "openid profile email",
        discovery = ngx.var.oidc_discovery_url,
        client_id = ngx.var.oidc_client_id,
        client_secret = ngx.var.oidc_client_secret,
        session = {
            secret = ngx.var.oidc_session_secret,
        },
    }

    local res, err = openidc.authenticate(opts)
    
    if err then
        ngx.status = 500
        ngx.say("Callback error: ", err)
        ngx.exit(500)
    end

    -- Redirect to original URL
    local original_url = ngx.var.cookie_oidc_original_url or "/"
    ngx.header["Set-Cookie"] = "oidc_original_url=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT"
    ngx.redirect(original_url)
end

function _M.logout()
    local opts = {
        discovery = ngx.var.oidc_discovery_url,
        logout_path = "/oidc/logout",
        redirect_after_logout_uri = ngx.var.scheme .. "://" .. ngx.var.host .. "/",
    }

    openidc.logout(opts)
end

return _M
