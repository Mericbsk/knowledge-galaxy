from core import EXAMPLE, rules, extract
import web_common
web_common.EXAMPLE={"text":EXAMPLE}
def run(data):
    text=data.get("text","")
    return extract(text) if data.get("ai") is True else rules(text)
web_common.run=run
if __name__=="__main__": web_common.serve()
